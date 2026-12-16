"""Guide de montage (guide.json) et chronologie de la vidéo montée. Fonctions pures : le découpage des pauses
(qui lit le son) est passé en paramètre, ce qui permet de tester sans ffmpeg."""
import json
from pathlib import Path

import cadrage
import sous_titres

FPS = 30
FD = 1 / FPS


def lire_guide(chemin):
    """Lit un guide.json (ou le dossier qui le contient) et complète les chemins : tout est résolu depuis le dossier de la vidéo."""
    chemin = Path(chemin)
    if chemin.is_dir():
        chemin = chemin / "guide.json"
    clip = json.loads(chemin.read_text(encoding="utf-8"))
    dossier = chemin.parent.resolve()
    clip["_dossier"] = dossier
    clip["_guide"] = chemin.resolve()
    clip.setdefault("nom", dossier.name)
    clip.setdefault("suffixe", "")
    for cle in ("morceaux", "source", "largeur", "hauteur", "visage", "plein"):
        if cle not in clip:
            raise ValueError(f"guide.json : champ « {cle} » manquant")
    clip["source"] = str((dossier / clip["source"]).resolve())
    sortie = clip.get("sortie")
    clip["_sortie"] = (dossier / sortie).resolve() if sortie else dossier / "export" / f"{clip['nom']}-9x16{clip['suffixe']}.mp4"
    clip["_storyboard"] = (dossier / clip.get("storyboard", "storyboard.json")).resolve()
    return clip


def chemin_mots(clip, canal):
    return clip["_dossier"] / clip.get("mots", f"mots_{canal}.json")


def dossier_travail(clip, racine):
    """Dossier des images de travail : <Temp>/monteur-<nom>/."""
    return Path(racine) / f"monteur-{clip['nom']}"


def construire(clip, decouper, charger_mots=None):
    """Temps de sortie de chaque morceau et de chaque mot, groupes de sous-titres.
    decouper(m) -> [(a, b), ...] : les parties du morceau gardées (après suppression des pauses).
    charger_mots(m) -> mots de la transcription pour ce morceau."""
    charger_mots = charger_mots or (lambda m: sous_titres.mots_source(chemin_mots(clip, m["canal"]), m["debut"], m["fin"]))
    morceaux, groupes, t0, fin, pleins = [], [], 0.0, None, []
    for m in clip["morceaux"]:
        js = sous_titres.chronometrer(m, m["sous_titres"], charger_mots(m))
        sorties = []
        moment = bool(m.get("plein")) and not m.get("plein_ecran")
        v = float(m.get("vitesse", 1) or 1)  # 28/11/2026 : morceau accéléré (hook en x1,25), même hauteur de voix
        for a, b in decouper(m):
            n = round((b - a) / v / FD)
            if n <= 0:
                continue
            morceaux.append({"canal": m["canal"], "cx": m["cx"], "cy": m["cy"], "gain": m.get("gain", 0), "debut": a, "n": n, "plein": cadrage.morceau_plein(m), "vitesse": v})
            sorties.append((a, a + n * FD * v, t0))
            if moment:  # moment plein écran : le haut blanc disparaît ; les morceaux qui se suivent ne font qu'un seul moment
                if pleins and abs(pleins[-1][1] - t0) < 1e-6:
                    pleins[-1][1] = t0 + n * FD
                else:
                    pleins.append([t0, t0 + n * FD])
            t0 += n * FD
        if not sorties:
            raise ValueError(f"morceau {m['debut']}-{m['fin']} : plus rien après coupe des pauses")
        if m.get("plein_ecran") and fin is None:
            fin = sorties[0][2]

        def vers_sortie(t, sorties=sorties, v=v):
            for a, b, s in sorties:
                if t < b:
                    return s + max(t - a, 0) / v
            return sorties[-1][2] + (sorties[-1][1] - sorties[-1][0]) / v
        for g in sous_titres.grouper(js):
            groupes.append({"question": False, "plein": moment, "mots": [{"mot": j["mot"], "cle": j["cle"], "t": vers_sortie(j["t"])} for j in g]})
    for i, g in enumerate(groupes):
        g["debut"] = g["mots"][0]["t"]
        g["fin"] = groupes[i + 1]["mots"][0]["t"] if i + 1 < len(groupes) else t0
        for k, mot in enumerate(g["mots"]):
            mot["fin"] = g["mots"][k + 1]["t"] if k + 1 < len(g["mots"]) else g["fin"]
    return {"morceaux": morceaux, "groupes": groupes, "total": t0, "fin": fin if fin is not None else t0, "questions": [],
            "pleins": pleins, "haut": cadrage.haut(clip), "cadre": cadrage.cadre(clip) if "visage" in clip else None,
            # Montage d'appel (26/11/2026) : sans_scene = pas de zone haute ni de barre ; la prise (visio déjà composée) couvre tout le cadre.
            "sans_scene": bool(clip.get("sans_scene"))}


def mots_a_plat(tl):
    """Les mots des sous-titres dans l'ordre, avec leur temps de sortie (ce que cherche T() dans le navigateur)."""
    return [m for g in tl["groupes"] if not g.get("question") for m in g["mots"]]


def source_au_temps(tl, t):
    """Morceau et temps dans la prise qui correspondent au temps t de la vidéo montée."""
    t0 = 0.0
    for m in tl["morceaux"]:
        d = m["n"] * FD
        if t < t0 + d:
            return m, m["debut"] + (t - t0) * m.get("vitesse", 1)
        t0 += d
    m = tl["morceaux"][-1]
    return m, m["debut"] + m["n"] * FD * m.get("vitesse", 1) - 0.05
