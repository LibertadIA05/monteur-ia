"""Monteur IA : monte une vidéo verticale (scènes animées en haut, visage en bas) à partir de son guide.json et de son storyboard.json.

Usage :
  python monter.py <dossier vidéo ou guide.json>                    rendu complet
  python monter.py <guide> --verifier                               valide le storyboard + contrôle de débordement, sans rendu
  python monter.py <guide> --apercu 0.5,3,8,12                      planche d'images composées à ces instants (sans rendu complet)
  python monter.py <guide> --tetes                                  planche des têtes (repère cx, cy de chaque morceau)
  python monter.py <guide> --auto-tete                              propose cx, cy par détection de visage (si OpenCV est installé)
Options : --ouvriers N (navigateurs en parallèle pour les images, défaut min(8, coeurs))
Les images de travail vont dans <Temp>/monteur-<nom>/ ; l'export dans le champ « sortie » du guide, sinon <dossier>/export/<nom>-9x16<suffixe>.mp4."""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import wave
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

import cadrage
import sous_titres
import storyboard
import timeline
from timeline import FD, FPS

ICI = Path(__file__).parent
PAUSE_MAX, GARDE = 0.25, 0.05
# Prise HDR (HLG, iPhone) vers SDR. 04/12/2026 : l'ancienne courbe (npl=203, mobius) écrasait les blancs (228/255 au plus) et
# remontait les tons moyens : image laiteuse, trop claire et rosée (Martin : « problème de luminosité »). Celle-ci (hable, npl=250,
# blancs relevés de 8 %) donne les niveaux des prises SDR des jours précédents.
HDR_SDR = "zscale=t=linear:npl=250,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,colorlevels=rimax=0.92:gimax=0.92:bimax=0.92"


# ---- son ---------------------------------------------------------------------------------------------------------

def canal_mono(canal):
    return "aformat=channel_layouts=mono" if canal == "mix" else f"pan=mono|c0={canal}"


def audio_morceau(clip, m):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{m['debut']:.3f}", "-t", f"{m['fin'] - m['debut']:.3f}", "-i", clip["source"], "-map", "0:a:0",
                           "-af", canal_mono(m["canal"]), "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)


def suivre_son(son, k, borne, sens, creux=10):
    """Avance de k vers borne tant qu'on est dans le son qui touche le mot (creux de moins de 0,1 s compris) ; rend le 1er indice hors de ce son."""
    while k != borne and 0 <= k < len(son):
        if son[k]:
            k += sens
            continue
        j = k
        while j != borne and 0 <= j < len(son) and not son[j]:
            j += sens
        if abs(j - k) < creux and j != borne and 0 <= j < len(son) and son[j]:
            k = j
        else:
            break
    return k


def couper_pauses(clip, m):
    """Découpe un morceau autour de ses silences de plus de 0,25 s (mesurés sur le son, et sur les blancs de la transcription)."""
    a = audio_morceau(clip, m)
    pas = 160
    db = np.array([20 * np.log10(np.sqrt((a[k:k + pas] ** 2).mean()) + 1e-9) for k in range(0, len(a) - pas, pas)])
    muet = db < max(np.percentile(db, 8) + 6, db.max() - 30)
    mots = sous_titres.mots_source(timeline.chemin_mots(clip, m["canal"]), m["debut"], m["fin"])
    son = ~muet.copy()  # le son mesuré, avant les blancs de la transcription
    for x, y in zip(mots, mots[1:]):
        if y["start"] - x["end"] > 0.4:
            # Blanc de la transcription : muet seulement entre la fin du son qui prolonge le mot d'avant et le début du son
            # qui annonce le mot d'après (la transcription finit parfois un mot trop tôt : « 100% » perdait « …cent », 21/11/2026).
            i0, i1 = max(int((x["end"] + 0.03 - m["debut"]) / 0.01), 0), max(int((y["start"] - 0.03 - m["debut"]) / 0.01), 0)
            i0, i1 = suivre_son(son, i0, i1, 1), suivre_son(son, i1 - 1, i0 - 1, -1) + 1
            if i0 < i1:
                muet[i0:i1] = True
    parties, debut, k = [], m["debut"], 0
    while k < len(db):
        if muet[k]:
            j = k
            while j < len(db) and muet[j]:
                j += 1
            if k == 0:
                debut = m["debut"] + max(j * 0.01 - GARDE, 0)
            elif j == len(db):
                parties.append((debut, m["debut"] + k * 0.01 + GARDE))
                return parties
            elif (j - k) * 0.01 > PAUSE_MAX:
                parties.append((debut, m["debut"] + k * 0.01 + GARDE))
                debut = m["debut"] + j * 0.01 - GARDE
            k = j
        else:
            k += 1
    parties.append((debut, m["fin"]))
    return parties


def entrees(clip, tl):
    args = []
    for m in tl["morceaux"]:
        args += ["-ss", f"{m['debut']:.3f}", "-t", f"{m['n'] * FD * m.get('vitesse', 1) + 0.3:.3f}", "-i", clip["source"]]
    return args


def filtre_voix(tl):
    parties = []
    for i, m in enumerate(tl["morceaux"]):
        d, v = m["n"] * FD, m.get("vitesse", 1)
        tempo = f"atempo={v:.4f}," if abs(v - 1) > 1e-6 else ""  # même hauteur de voix
        parties.append(f"[{i}:a:0]atrim=duration={d * v:.6f},asetpts=PTS-STARTPTS,{tempo}{canal_mono(m['canal'])},highpass=f=80,volume={m['gain']}dB,"
                       f"afade=t=in:d=0.012,afade=t=out:st={d - 0.012:.3f}:d=0.012[a{i}]")
    n = len(tl["morceaux"])
    parties.append("".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[amix]")
    return ";".join(parties)


def fin_musique(clip, tl):
    """Temps de sortie où la musique doit finir : la fin de la phrase « jusqua » du guide (repère comme au storyboard), ou None."""
    m = clip.get("musique") or {}
    if not m.get("jusqua"):
        return None
    phrase, rang, decal = storyboard.analyser_repere(m["jusqua"])
    jetons, mots = storyboard.jetons_guide(clip), timeline.mots_a_plat(tl)
    i = storyboard.trouver(phrase, jetons, rang)
    if i is None:
        raise ValueError(f"guide.json : musique, phrase « {m['jusqua']} » introuvable dans les sous-titres")
    k = i + len(phrase.split()) - 1
    if len(jetons) != len(mots) or sous_titres.norm(mots[k]["mot"]) != jetons[k]["norm"]:
        raise ValueError("guide.json : musique, mots des sous-titres et de la chronologie décalés")
    return mots[k]["fin"] + decal


def lire_musique(clip, duree=None):
    """Musique facultative du guide (« musique » : fichier, debut, db, fondu, jusqua), décodée en mono 48 kHz.
    Le fichier se cherche dans le dossier de la vidéo, puis dans moteur/bruitages/. Avec duree, elle est étirée ou resserrée
    (atempo, même hauteur) pour durer exactement duree secondes. Rend (échantillons, début en s, gain en dB) ou None."""
    m = clip.get("musique")
    if not m:
        return None
    f = Path(m["fichier"])
    if not f.is_absolute():
        f = clip["_dossier"] / f if (clip["_dossier"] / f).exists() else ICI / "bruitages" / f
    if not f.exists():
        raise ValueError(f"guide.json : musique introuvable ({m['fichier']})")
    filtre = []
    if duree:
        d0 = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                                  capture_output=True, text=True, check=True).stdout)
        if duree <= 0.2:
            raise ValueError(f"guide.json : musique, durée calée trop courte ({duree:.2f} s)")
        k = d0 / duree  # atempo accepte 0,5 à 2 : on enchaîne si besoin
        while k < 0.5:
            filtre.append("atempo=0.5")
            k /= 0.5
        while k > 2:
            filtre.append("atempo=2")
            k /= 2
        filtre.append(f"atempo={k:.5f}")
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), *(["-af", ",".join(filtre)] if filtre else []),
                           "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(brut, np.float32).copy()
    n = min(len(x), int(float(m.get("fondu", 0.15)) * 48000))
    if n:
        x[-n:] *= np.linspace(1, 0, n, dtype=np.float32)  # fondu de sortie : pas de clic si le fichier s'arrête net
    return x, float(m.get("debut", 0)), float(m.get("db", 0))


def piste_bruitages(ev, total, chemin, musique=None):
    """Impacts (avec balayage) et clics sur une piste à part, les clics nettement sous la voix ; la musique du guide s'y ajoute."""
    def lire(nom):
        with wave.open(str(ICI / "bruitages" / nom)) as w:
            return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    sr = 48000
    x = np.zeros(int((total + 1) * sr), np.float32)

    def poser(son, t, db):
        k = int(t * sr)
        fin = min(k + len(son), len(x))
        if k >= 0:
            x[k:fin] += son[:fin - k] * 10 ** (db / 20)
    for t in ev["impacts"]:
        poser(lire("impact.wav"), t, -8)
        poser(lire("balayage.wav"), t - 0.3, -26)
    for t in ev["clics"]:
        poser(lire("clic.wav"), t, -28)
    if musique is not None:
        poser(*musique)
    with wave.open(str(chemin), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def caler_volume(sortie):
    """Amène le mix final (voix et bruitages) à -14 LUFS : l'image est copiée, seul le son est refait."""
    mesure = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(sortie), "-af", "ebur128", "-f", "null", "-"],
                            capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stderr
    gain = -14 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", mesure)[-1])
    tmp = sortie.with_name("_" + sortie.name)
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(sortie), "-c:v", "copy", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.76:level=false",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp)], check=True)
    for essai in range(12):
        try:
            tmp.replace(sortie)
            return
        except PermissionError:
            if essai == 11:
                raise
            time.sleep(5)


# ---- image -------------------------------------------------------------------------------------------------------

def placement(clip, m):
    """Filtre qui pose l'image de la prise sur un calque 1080 x 1920 : tête au repère (cx, cy) amenée en (540, yf).
    Partage haut/bas selon zones, carte arrondie si l'image est plus petite que la largeur, plein écran pour les moments plein."""
    return cadrage.filtre(clip, m, HDR_SDR)


def graphe_video(tl, poser, sync=True):
    """Filtres de l'image : chaque morceau découpé à n images (vitesse appliquée), mis bout à bout ([vc]), puis le calque des scènes
    (entrée n° len(morceaux), une image par 1/30 s) posé dessus ([vs]). poser(m) = filtre de placement de la prise.
    04/12/2026 : les deux flux sont renumérotés image par image (settb=1/30, setpts=N) avant de les superposer. Sans cela, après un
    morceau accéléré, une image de la vidéo pouvait tomber quelques microsecondes avant celle du calque : le calque prenait l'image
    précédente (haut noir d'une image à la sortie d'un moment plein écran, vu sur R-20261204-9)."""
    n = len(tl["morceaux"])
    videos = [f"[{i}:v:0]trim=duration={m['n'] * FD * m.get('vitesse', 1):.6f},setpts=(PTS-STARTPTS)/{m.get('vitesse', 1):.4f},fps={FPS},trim=end_frame={m['n']},{poser(m)},setsar=1[v{i}]"
              for i, m in enumerate(tl["morceaux"])]
    renum = f",settb=1/{FPS},setpts=N" if sync else ""
    return videos + ["".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0{renum}[vc]",
                     f"[{n}:v]null{renum}[cq]",
                     "[vc][cq]overlay=0:0:eof_action=repeat:format=auto,format=yuv420p[vs]"]


def preparer_captures(sbc, clip, travail):
    """Extrait les images des blocs « capture » (mp4 : une image par 1/30 s à la vitesse demandée ; image : copiée)."""
    for ident, b in storyboard.captures(sbc):
        src = (clip["_dossier"] / b["fichier"]).resolve()
        dossier = travail / "captures" / ident
        shutil.rmtree(dossier, ignore_errors=True)
        dossier.mkdir(parents=True)
        if src.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            cible = dossier / ("image" + src.suffix.lower())
            shutil.copy(src, cible)
            w, h = Image.open(cible).size
            b.update({"_n": 1, "_url": cible.as_uri(), "_ext": "", "_w": w, "_h": h})
            continue
        duree = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)], capture_output=True, text=True, check=True).stdout.strip())
        debut, fin, vit = float(b.get("debut", 0)), min(float(b.get("fin", duree)), duree), float(b.get("vitesse", 1))
        if fin <= debut:
            sys.exit(f"capture {ident} : début {debut} s après la fin ({fin} s ; la capture dure {duree:.1f} s)")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{debut:.3f}", "-t", f"{fin - debut:.3f}", "-i", str(src), "-an",
                        "-vf", f"setpts=PTS/{vit},fps={FPS},scale='min(iw,1800)':-2", "-q:v", "3", str(dossier / "%05d.jpg")], check=True)
        n = len(list(dossier.glob("*.jpg")))
        w, h = Image.open(dossier / "00001.jpg").size
        b.update({"_n": n, "_url": dossier.as_uri() + "/", "_ext": ".jpg", "_w": w, "_h": h})


def ouvrir(pw, tl, sbc):
    page = pw.chromium.launch().new_page(viewport={"width": 1080, "height": 1920})
    erreurs = []
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.goto((ICI / "scenes" / "moteur.html").as_uri())
    page.evaluate("document.fonts.ready")
    try:
        ev = page.evaluate("([tl, sb]) => demarrer(tl, sb)", [{k: tl.get(k) for k in ("groupes", "fin", "questions", "pleins", "haut", "cadre", "sans_scene")}, sbc])
    except Exception as e:
        sys.exit(f"Erreur dans le navigateur : {str(e).splitlines()[0]}")
    if erreurs:
        sys.exit(erreurs)
    return page, ev


def _ouvrier(args):
    """Rend les images [k0, k1) dans son propre navigateur (rendre(t) ne dépend que de t : les images sont indépendantes)."""
    tl, sbc, k0, k1, dossier = args
    with sync_playwright() as pw:
        page, _ = ouvrir(pw, tl, sbc)
        for k in range(k0, k1):
            page.evaluate("async t => { await chargerCaptures(t); rendre(t); }", k / FPS)
            page.screenshot(path=str(Path(dossier) / f"{k:05d}.png"), omit_background=True)
    return k1 - k0


def rendre_images(tl, sbc, n_img, dossier, ouvriers):
    pas = -(-n_img // ouvriers)
    taches = [(tl, sbc, k, min(k + pas, n_img), str(dossier)) for k in range(0, n_img, pas)]
    with ProcessPoolExecutor(max_workers=len(taches)) as ex:
        list(ex.map(_ouvrier, taches))


def apercu(clip, tl, page, temps, dossier):
    """Images composées (prise + scène) aux temps donnés, et une planche lisible (4 colonnes)."""
    vignettes = []
    for i, t in enumerate(temps):
        page.evaluate("async t => { await chargerCaptures(t); rendre(t); }", t)
        scene = dossier / f"s{i:02d}.png"
        page.screenshot(path=str(scene), omit_background=True)
        m, ts = timeline.source_au_temps(tl, t)
        fond = dossier / f"f{i:02d}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.3f}", "-i", clip["source"], "-frames:v", "1", "-vf", placement(clip, m), str(fond)], check=True)
        im = Image.open(fond).convert("RGBA")
        im.alpha_composite(Image.open(scene).convert("RGBA"))
        sortie = dossier / f"a{i:02d}.png"
        im.convert("RGB").save(sortie)
        vignettes.append((sortie, t))
    cols = min(4, len(vignettes))
    lignes = (len(vignettes) + cols - 1) // cols
    planche = Image.new("RGB", (cols * 360, lignes * 640), (80, 90, 100))
    for i, (v, t) in enumerate(vignettes):
        vi = Image.open(v).resize((360, 640))
        ImageDraw.Draw(vi).text((8, 8), f"{t:.1f}s", fill=(255, 0, 0))
        planche.paste(vi, ((i % cols) * 360, (i // cols) * 640))
    chemin = dossier / "apercu.jpg"
    planche.save(chemin, quality=90)
    print("planche :", chemin)


def planche_tetes(clip, tl, dossier):
    """Un cliché par morceau, tel qu'il sera monté (partage haut/bas ou plein écran), avec : la ligne de la couture (zone visage),
    la croix du repère (cx, cy), et si le guide a « tete » le haut des cheveux (vert) et le menton (bleu)."""
    vignettes = []
    hz = cadrage.haut(clip)
    for i, m in enumerate(clip["morceaux"]):
        plein = cadrage.morceau_plein(m)
        mm = {"cx": m["cx"], "cy": m["cy"], "plein": plein}
        ts = (m["debut"] + m["fin"]) / 2
        f = dossier / f"t{i:02d}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.3f}", "-i", clip["source"], "-frames:v", "1", "-vf", placement(clip, mm), str(f)], check=True)
        im = Image.open(f).convert("RGB")
        d = ImageDraw.Draw(im)
        g = cadrage.geometrie(clip, mm)
        yc = g["yc"]
        if not plein:
            d.rectangle([0, 0, 1080, hz], fill=(235, 238, 242))
            d.line([(0, hz), (1080, hz)], fill=(246, 116, 43), width=6)
        d.line([(m["cx"] * 0 + 520, yc), (560, yc)], fill=(255, 0, 0), width=6)
        d.line([(540, yc - 20), (540, yc + 20)], fill=(255, 0, 0), width=6)
        if clip.get("tete"):
            for dy, col in ((-clip["tete"]["cheveux"], (0, 170, 0)), (clip["tete"]["menton"], (0, 90, 255))):
                y = yc + dy * g["s"]
                d.line([(0, y), (1080, y)], fill=col, width=5)
        d.text((10, hz + 12 if not plein else 12), f"{i + 1}{' PLEIN' if plein else ''} cy={m['cy']}", fill=(255, 0, 0))
        vignettes.append(im.resize((270, 480)))
    cols = min(8, len(vignettes))
    lignes = (len(vignettes) + cols - 1) // cols
    planche = Image.new("RGB", (cols * 270, lignes * 480), (60, 60, 60))
    for i, v in enumerate(vignettes):
        planche.paste(v, ((i % cols) * 270, (i // cols) * 480))
    chemin = dossier / "tetes.jpg"
    planche.save(chemin, quality=88)
    print("planche des têtes :", chemin)
    for a in cadrage.verifier_tete(clip):
        print("tête :", a)
    if clip.get("tete"):
        print("cadrage proposé pour la tête entière :", cadrage.proposer_cadrage(clip["tete"], clip["largeur"], hz))


def auto_tete(clip):
    import tete
    if not tete.disponible():
        print("OpenCV (cv2) n'est pas installé : pas de calcul automatique. Réglage à la main : lancer --tetes, puis corriger cx et cy dans guide.json.")
        return
    for i, m in enumerate(clip["morceaux"]):
        r = tete.centre_tete(clip["source"], (m["debut"] + m["fin"]) / 2)
        print(f"morceau {i + 1}: guide cx={m['cx']} cy={m['cy']}  détecté {r}" if r else f"morceau {i + 1}: aucun visage détecté")


# ---- principal ---------------------------------------------------------------------------------------------------

def option(nom, defaut=None):
    return sys.argv[sys.argv.index(nom) + 1] if nom in sys.argv else defaut


def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit(__doc__)
    debut_total = time.time()
    clip = timeline.lire_guide(sys.argv[1])
    sys.stdout.reconfigure(encoding="utf-8")
    if "--auto-tete" in sys.argv:
        return auto_tete(clip)
    travail = timeline.dossier_travail(clip, tempfile.gettempdir())
    travail.mkdir(parents=True, exist_ok=True)
    if "--tetes" in sys.argv:  # sans storyboard : la voie Remotion n'en a pas (16/12/2026)
        return planche_tetes(clip, None, travail)
    try:
        sb = storyboard.lire(clip["_storyboard"])
    except ValueError as e:
        sys.exit(str(e))
    # 1. chronologie (lit le son pour couper les pauses)
    tl = timeline.construire(clip, lambda m: couper_pauses(clip, m))
    tl["action"] = storyboard.action_finale(sb, clip)
    n_img = round(tl["total"] * FPS)
    print("durée", round(tl["total"], 2), "s ; morceaux", len(tl["morceaux"]), "; fin plein écran à", round(tl["fin"], 2), "s")
    (travail / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    for a in cadrage.verifier_tete(clip):
        print("tête :", a)
    musique = None
    if clip.get("musique"):  # erreur tout de suite si le fichier ou la phrase manque, même pour --verifier
        try:
            fin_mus = fin_musique(clip, tl)
            debut_mus = float(clip["musique"].get("debut", 0))
            musique = lire_musique(clip, fin_mus - debut_mus if fin_mus is not None else None)
        except ValueError as e:
            sys.exit(str(e))
        print(f"musique : {clip['musique']['fichier']} de {musique[1]:.2f} à {musique[1] + len(musique[0]) / 48000:.2f} s, {musique[2]:+.0f} dB")
    # 2. validation du storyboard contre les sous-titres
    rapport = storyboard.valider(sb, clip, temps=[m["t"] for m in timeline.mots_a_plat(tl)], pleins=tl["pleins"])
    if rapport.erreurs or rapport.avertissements:
        print(rapport.texte())
    if not rapport.ok:
        sys.exit(f"Storyboard refusé : {len(rapport.erreurs)} erreur(s).")
    sbc = storyboard.compiler(sb, clip)
    preparer_captures(sbc, clip, travail)
    # 3. page, contrôle de débordement, aperçu
    with sync_playwright() as pw:
        page, ev = ouvrir(pw, tl, sbc)
        print("impacts", [round(t, 2) for t in ev["impacts"]], "; clics", len(ev["clics"]))
        deb = page.evaluate("verifierDebordements()")
        for d in deb:
            print("débordement :", d)
        if not deb:
            print("débordements : aucun")
        if "--verifier" in sys.argv:
            return
        images = travail / "images"
        if "--apercu" in sys.argv:
            shutil.rmtree(images, ignore_errors=True)
            images.mkdir(parents=True)
            apercu(clip, tl, page, [float(x) for x in option("--apercu").split(",")], images)
            return
    # 4. images
    shutil.rmtree(images, ignore_errors=True)
    images.mkdir(parents=True)
    ouvriers = int(option("--ouvriers", min(8, os.cpu_count() or 4)))
    t = time.time()
    rendre_images(tl, sbc, n_img, images, ouvriers)
    print(f"images : {n_img} en {time.time() - t:.0f} s ({ouvriers} navigateurs)")
    # 5. son et encodage
    t = time.time()
    bruits = images / "bruitages.wav"
    piste_bruitages(ev, tl["total"], bruits, musique)
    voix = filtre_voix(tl)
    mesure = subprocess.run(["ffmpeg", "-hide_banner", *entrees(clip, tl), "-filter_complex", voix + ";[amix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[s]", "-map", "[s]", "-f", "null", "-"],
                            capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stderr
    me = json.loads(re.search(r"\{[^{}]*input_i[^{}]*\}", mesure, re.S).group(0))
    n = len(tl["morceaux"])
    fc = ";".join(graphe_video(tl, lambda m: placement(clip, m)) + [
                            voix,
                            f"[amix]loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={me['input_i']}:measured_TP={me['input_tp']}:measured_LRA={me['input_lra']}:"
                            f"measured_thresh={me['input_thresh']}:offset={me['target_offset']},aresample=48000,aformat=channel_layouts=stereo[as]",
                            f"[{n + 1}:a:0]aformat=channel_layouts=stereo[bt]",
                            "[as][bt]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=false[afin]"])
    sortie = clip["_sortie"]
    sortie.parent.mkdir(parents=True, exist_ok=True)
    if sortie.exists():  # jamais d'écrasement silencieux : l'ancien export est mis de côté (copie horodatée)
        sortie.rename(sortie.with_name(sortie.name + datetime.now().strftime(".bak-%Y%m%d-%H%M")))
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *entrees(clip, tl), "-framerate", str(FPS), "-i", str(images / "%05d.png"), "-i", str(bruits),
                    "-filter_complex", fc, "-map", "[vs]", "-map", "[afin]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(sortie)], check=True)
    caler_volume(sortie)
    print(f"encodage : {time.time() - t:.0f} s")
    print(f"total : {time.time() - debut_total:.0f} s pour {tl['total']:.1f} s de vidéo")
    print("écrit :", sortie)


if __name__ == "__main__":
    main()
