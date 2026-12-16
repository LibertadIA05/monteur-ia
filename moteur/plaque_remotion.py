"""Pont moteur -> Remotion (08/12/2026). Le moteur garde ce que Martin a validé : coupes, pauses, cadrage de la tête, HDR -> SDR,
voix, suspense sous le hook, volume. Remotion dessine par-dessus : le haut animé, les sous-titres, la barre, les chapitres, le plan de fin.

Usage (depuis moteur/) :
  python plaque_remotion.py <dossier vidéo ou guide.json> [--projet <dépôt>/remotion] [--id <id>]
      écrit <projet>/public/<id>/ : plaque.mp4 (visage posé, 1080 x 1920, 30 i/s, sans son), son.wav (voix + musique du guide,
      -14 LUFS) et timeline.json (images, morceaux, moments plein, mots et groupes de sous-titres, en temps de sortie)
  ... --images 2,8,14,22   images fixes de la composition Remotion <id> à ces instants (s), en planche (--echelle 1 : pleine taille) :
                            <Temp>/monteur-<nom>/remotion/apercu.jpg (la plaque doit déjà exister)
  ... --rendre             rend la composition <id> avec Remotion, cale le volume à -14 LUFS (monter.caler_volume)
                            et écrit l'export (champ « sortie » du guide ; un export existant est mis de côté en .bak)
  ... --sans-plaque         avec --images ou --rendre : ne refait pas la plaque
Le guide.json est celui du moteur (MODE-EMPLOI.md) ; la scène est écrite en React dans <projet>/src/videos/<id>.tsx (elle exporte « video »),
rendue par son point d'entrée src/entrees/<id>.ts (écrit ici). Plaque et rendu passent par la file d'attente « lourd » (1 à la fois : 15 Go de mémoire)."""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

import cadrage
import monter
import sous_titres
import timeline
import verrou
from timeline import FD, FPS

PROJET_DEFAUT = Path(__file__).resolve().parent.parent / "remotion"


def option(nom, defaut=None):
    return sys.argv[sys.argv.index(nom) + 1] if nom in sys.argv else defaut


# ---- chronologie pour Remotion (fonction pure) ---------------------------------------------------------------------

def donnees_remotion(clip, tl):
    """La chronologie lue par Remotion : tout en images (30 i/s) sauf les temps des mots (secondes de sortie).
    morceaux : mode partage / carte / plein (moment plein écran, le haut disparaît) / fin (plan de fin avec l'action).
    mots : les mots des sous-titres dans l'ordre, avec norm (ce que cherchent les repères), cle (orange permanent), plein.
    groupes : ce qui est à l'écran ensemble (2-3 mots), par indices dans mots."""
    fin_img = round(tl["fin"] * FPS)
    carte = "visage" in clip and cadrage.en_carte(clip)
    morceaux, k = [], 0
    for m in tl["morceaux"]:
        if m["plein"] and k >= fin_img:
            mode = "fin"
        elif m["plein"]:
            mode = "plein"
        else:
            mode = "carte" if carte else "partage"
        morceaux.append({"debut": k, "fin": k + m["n"], "n": m["n"], "mode": mode, "vitesse": m.get("vitesse", 1)})
        k += m["n"]
    mots, groupes = [], []
    for g in tl["groupes"]:
        if g.get("question"):
            continue
        idx = []
        for x in g["mots"]:
            idx.append(len(mots))
            mots.append({"mot": x["mot"], "norm": sous_titres.norm(x["mot"]), "cle": bool(x["cle"]), "t": round(x["t"], 4),
                         "fin": round(x["fin"], 4), "plein": bool(g["plein"])})
        groupes.append({"debut": round(g["debut"], 4), "fin": round(g["fin"], 4), "plein": bool(g["plein"]), "mots": idx})
    return {"version": 1, "nom": clip.get("nom"), "fps": FPS, "largeur": 1080, "hauteur": 1920, "images": k,
            "duree": round(k * FD, 4), "haut": tl["haut"], "cadre": tl.get("cadre"), "fin": fin_img,
            "pleins": [[round(a * FPS), round(b * FPS)] for a, b in tl["pleins"]],
            "morceaux": morceaux, "mots": mots, "groupes": groupes}


# ---- plaque et son -------------------------------------------------------------------------------------------------

def bandes_noires(clip):
    """Morceaux en partage dont l'image commence sous la couture : une bande noire s'y verrait (cy trop petit)."""
    alertes = []
    for i, m in enumerate(clip["morceaux"]):
        if cadrage.morceau_plein(m) or "visage" not in clip:
            continue
        g = cadrage.geometrie(clip, {"cx": m["cx"], "cy": m["cy"], "plein": False})
        bande = g["pad"][1] - cadrage.haut(clip)
        if bande > 0:
            alertes.append(f"morceau {i + 1} ({m['debut']} s) : bande noire de {bande} px sous la couture, monter cy d'autant")
    return alertes


def decoupeur(clip):
    """Coupe des pauses du moteur, sauf pour un morceau « sans_coupe » (08/12/2026) : un plan de fin tenu, où Martin écoute
    sans parler pendant que l'action s'affiche, quand sa dernière phrase doit encore se voir en haut (liste, chiffre).
    La pause finale qui en résulte est voulue : controler.py la signale, c'est attendu."""
    return lambda m: [(m["debut"], m["fin"])] if m.get("sans_coupe") else monter.couper_pauses(clip, m)


def fabriquer(clip, tl, dossier, musique=None):
    """Écrit plaque.mp4 (image), son.wav (voix + musique) et timeline.json dans dossier. Réutilise le graphe du moteur
    (monter.graphe_video, avec un calque entièrement transparent) : cadrage et synchronisation identiques au moteur."""
    dossier = Path(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    n = len(tl["morceaux"])
    total_img = sum(m["n"] for m in tl["morceaux"])
    total = total_img * FD
    entrees = monter.entrees(clip, tl)
    calque = ["-f", "lavfi", "-i", f"color=c=black@0.0:s=1080x1920:r={FPS}:d={total + 1:.3f},format=rgba"]
    fc = ";".join(monter.graphe_video(tl, lambda m: monter.placement(clip, m)))
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *entrees, *calque, "-filter_complex", fc, "-map", "[vs]",
                    "-frames:v", str(total_img), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-g", "15", "-pix_fmt", "yuv420p",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                    "-movflags", "+faststart", str(dossier / "plaque.mp4")], check=True)
    # son : voix du moteur (fondus de 12 ms, accélération du hook), calée à -14 LUFS en deux passes, puis la musique du guide
    voix = monter.filtre_voix(tl)
    mesure = subprocess.run(["ffmpeg", "-hide_banner", *entrees, "-filter_complex", voix + ";[amix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[s]",
                             "-map", "[s]", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stderr
    me = json.loads(re.search(r"\{[^{}]*input_i[^{}]*\}", mesure, re.S).group(0))
    parties = [voix, f"[amix]loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={me['input_i']}:measured_TP={me['input_tp']}:"
                     f"measured_LRA={me['input_lra']}:measured_thresh={me['input_thresh']}:offset={me['target_offset']},"
                     f"aresample=48000,aformat=channel_layouts=stereo[as]"]
    extra = []
    if musique is not None:
        piste = dossier / "_musique.wav"
        monter.piste_bruitages({"impacts": [], "clics": []}, total, piste, musique)
        extra = ["-i", str(piste)]
        parties += [f"[{n}:a:0]aformat=channel_layouts=stereo[bt]", "[as][bt]amix=inputs=2:normalize=0:duration=first[am]"]
        final = "[am]"
    else:
        final = "[as]"
    parties.append(f"{final}alimiter=limit=0.84:level=false,apad=whole_dur={total:.4f},atrim=end={total:.4f}[afin]")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *entrees, *extra, "-filter_complex", ";".join(parties),
                    "-map", "[afin]", "-c:a", "pcm_s16le", "-ar", "48000", str(dossier / "son.wav")], check=True)
    if musique is not None:
        (dossier / "_musique.wav").unlink(missing_ok=True)
    (dossier / "timeline.json").write_text(json.dumps(donnees_remotion(clip, tl), ensure_ascii=False, indent=1), encoding="utf-8")


# ---- Remotion ------------------------------------------------------------------------------------------------------

def npx():
    chemin = shutil.which("npx")
    if not chemin:
        sys.exit("npx introuvable (Node.js)")
    return chemin


def entree(projet, ident):
    """Point d'entrée Remotion de la seule vidéo <ident> (src/entrees/<ident>.ts), écrit s'il manque. La scène doit exister."""
    projet = Path(projet)
    if not (projet / "src" / "videos" / f"{ident}.tsx").exists():
        sys.exit(f"scène absente : {projet / 'src' / 'videos' / (ident + '.tsx')} (elle exporte « video »)")
    rel = f"src/entrees/{ident}.ts"
    f = projet / rel
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        lignes = [f"// Écrit par plaque_remotion.py : le rendu de la seule vidéo {ident}.",
                  "import {registerRoot} from 'remotion';",
                  "import {racine} from '../Racine.tsx';",
                  f"import {{video}} from '../videos/{ident}.tsx';",
                  "",
                  "registerRoot(racine([video]));",
                  ""]
        f.write_text(chr(10).join(lignes), encoding="utf-8")
    return rel


def images_fixes(clip, projet, ident, temps, echelle=0.5):
    """Images fixes de la composition à ces instants, puis une planche (4 colonnes, temps écrit sous chaque image)."""
    from PIL import Image, ImageDraw
    d = timeline.dossier_travail(clip, tempfile.gettempdir()) / "remotion"
    shutil.rmtree(d, ignore_errors=True)
    d.mkdir(parents=True)
    cadres = [round(t * FPS) for t in temps]
    rel = entree(projet, ident)
    with verrou.file_attente("apercu", 2):
        subprocess.run([shutil.which("node") or "node", "scripts/apercu.mjs", rel, ident, ",".join(map(str, cadres)), str(d), str(echelle)], cwd=projet, check=True)
    vues = [Image.open(d / f"{c:05d}.png").convert("RGB") for c in cadres]
    w, h = vues[0].size
    col = 4
    lignes = (len(vues) + col - 1) // col
    planche = Image.new("RGB", (col * w, lignes * (h + 30)), "white")
    dessin = ImageDraw.Draw(planche)
    for i, (v, t) in enumerate(zip(vues, temps)):
        x, y = (i % col) * w, (i // col) * (h + 30)
        planche.paste(v, (x, y))
        dessin.text((x + 8, y + h + 6), f"{t:.2f} s (image {cadres[i]})", fill="black")
    planche.save(d / "apercu.jpg", quality=88)
    print("planche :", d / "apercu.jpg")


def rendre(clip, projet, ident):
    travail = timeline.dossier_travail(clip, tempfile.gettempdir())
    travail.mkdir(parents=True, exist_ok=True)
    brut = travail / "remotion.mp4"
    rel = entree(projet, ident)
    # Serveur GitHub (2 cœurs, 7 Go, 16/12/2026) : REMOTION_CONCURRENCE et REMOTION_CACHE_GO bornent la mémoire du rendu.
    reglages = [f"--concurrency={os.environ.get('REMOTION_CONCURRENCE', '2')}"]
    if os.environ.get("REMOTION_CACHE_GO"):
        reglages.append(f"--offthreadvideo-cache-size-in-bytes={int(float(os.environ['REMOTION_CACHE_GO']) * 1024 ** 3)}")
    with verrou.file_attente("lourd", 1):
        subprocess.run([npx(), "remotion", "render", rel, ident, str(brut), "--codec=h264", "--crf=16", "--pixel-format=yuv420p",
                        "--color-space=bt709", "--audio-codec=aac", "--audio-bitrate=320k", *reglages], cwd=projet, check=True)
    sortie = clip["_sortie"]
    sortie.parent.mkdir(parents=True, exist_ok=True)
    if sortie.exists():  # jamais d'écrasement silencieux
        sortie.rename(sortie.with_name(sortie.name + datetime.now().strftime(".bak-%Y%m%d-%H%M")))
    shutil.copyfile(brut, sortie)
    monter.caler_volume(sortie)
    print("écrit :", sortie)


def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    clip = timeline.lire_guide(sys.argv[1])
    projet = Path(option("--projet", PROJET_DEFAUT))
    ident = option("--id", clip["nom"])
    if "--sans-plaque" not in sys.argv:
        tl = timeline.construire(clip, decoupeur(clip))
        print("durée", round(tl["total"], 2), "s ; morceaux", len(tl["morceaux"]), "; plan de fin à", round(tl["fin"], 2), "s")
        for a in cadrage.verifier_tete(clip):
            print("tête :", a)
        for a in bandes_noires(clip):
            print("cadre :", a)
        musique = None
        if clip.get("musique"):
            fin_mus = monter.fin_musique(clip, tl)
            debut_mus = float(clip["musique"].get("debut", 0))
            musique = monter.lire_musique(clip, fin_mus - debut_mus if fin_mus is not None else None)
            print(f"musique : {clip['musique']['fichier']} de {musique[1]:.2f} à {musique[1] + len(musique[0]) / 48000:.2f} s")
        dossier = projet / "public" / ident
        with verrou.file_attente("lourd", 1):
            fabriquer(clip, tl, dossier, musique)
        d = donnees_remotion(clip, tl)
        print("plaque :", dossier, "|", d["images"], "images ; moments plein (images)", d["pleins"], "; plan de fin à l'image", d["fin"])
    if "--images" in sys.argv:
        images_fixes(clip, projet, ident, [float(x) for x in option("--images").split(",")], float(option("--echelle", 0.5)))
    if "--rendre" in sys.argv:
        rendre(clip, projet, ident)


if __name__ == "__main__":
    main()
