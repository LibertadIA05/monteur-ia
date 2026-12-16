"""Prise d'un clip dans un rush DJI de l'interview au studio (08/12/2026).
Extrait la plage, garde une bande de 2000 x 2160 autour de Martin (x de 1000 à 3000 dans l'image 4K : il y reste sur tous les
rushes ; mémoire et temps divisés par deux), convertit le HLG en SDR 30 i/s (courbe du moteur, monter.HDR_SDR) et écrit :
  <Temp>/monteur-<nom>/prise.mp4          la prise 4K (lourde, hors du kDrive) ; <nom> = nom du dossier de la vidéo
  <V>/mots_mix.json                       les mots du rush (son mélangé), décalés au temps de la prise
  <V>/mots_c1.json, transcription-c1.txt  la seule voix de Martin (canal droit), retranscrite au mot (Voxtral) : pour les coupes
Usage : python prise_rush.py <rush.MP4> <début s> <fin s> --dossier <V> [--refaire]
  <V>/guide.json                          un guide de départ (cadre, zones, sortie), sans morceaux, s'il n'existe pas
L'encodage passe par la file d'attente « lourd » (1 à la fois avec les plaques et les rendus : 15 Go de mémoire, 08/12/2026)."""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import httpx

import monter
import transcrire
import verrou

ICI = Path(__file__).resolve().parent
STUDIO = ICI.parent / "Studio-2026-12-08"
BANDE = (2000, 2160, 1000, 0)  # largeur, hauteur, x, y de la bande gardée dans l'image 4K


def mots_decales(segments, debut, fin):
    """Les mots dont le début tombe dans [debut - 0,5 ; fin], au temps de la prise (0 = debut)."""
    return [dict(s, start=round(s["start"] - debut, 3), end=round(s["end"] - debut, 3)) for s in segments if debut - 0.5 <= s["start"] <= fin]


def dossier_rush(rush):
    """DJI_..._0010_D.MP4 -> Studio-2026-12-08/rush-0010 (transcription du rush entier)."""
    m = re.search(r"_(\d{4})_D\.MP4$", str(rush), re.I)
    if not m:
        raise ValueError(f"nom de rush inattendu : {rush}")
    return STUDIO / f"rush-{m.group(1)}"


def convertir(rush, debut, fin, prise):
    tmp = prise.with_name("_" + prise.name)
    w, h, x, y = BANDE
    with verrou.file_attente("lourd", 1):
        print("conversion HLG -> SDR :", prise, flush=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "4", "-filter_threads", "4", "-ss", f"{debut:.3f}", "-t", f"{fin - debut:.3f}", "-i", str(rush),
                        "-map", "0:v:0", "-map", "0:a:0", "-vf", f"crop={w}:{h}:{x}:{y},{monter.HDR_SDR},fps=30", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-g", "30", "-c:a", "aac", "-b:a", "256k",
                        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", str(tmp)], check=True)
    tmp.replace(prise)


def transcrire_c1(prise, dossier):
    cle = (os.environ.get("MISTRAL_API_KEY") or "").strip()
    if not cle:
        print("MISTRAL_API_KEY absente : pas de transcription de la voix de Martin seule")
        return
    with tempfile.TemporaryDirectory() as t:
        mp3 = Path(t) / "c1.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(prise), "-map", "0:a:0", "-af", "pan=mono|c0=c1", "-ar", "16000", "-b:a", "48k", str(mp3)], check=True)
        champs = [("model", "voxtral-mini-latest"), ("timestamp_granularities", "word"), ("language", "fr")]
        with mp3.open("rb") as f:
            rep = httpx.post("https://api.mistral.ai/v1/audio/transcriptions", headers={"Authorization": f"Bearer {cle}"},
                             files=[(k, (None, v)) for k, v in champs] + [("file", (mp3.name, f, "audio/mpeg"))], timeout=600)
    if rep.status_code != 200:
        print("transcription c1 refusée :", rep.status_code, rep.text[:200])
        return
    d = rep.json()
    (dossier / "mots_c1.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    (dossier / "transcription-c1.txt").write_text("\n".join(transcrire.lignes_lisibles(d.get("segments", []))), encoding="utf-8")


def guide_de_depart(dossier, prise):
    """Le cadre de la série (validé sur l'exemple appels-18h) : partage 960/960, visage à l'échelle 1 (pixels natifs),
    plein écran à 1,4 ; tête ~110 px au-dessus du repère, ~175 px en dessous. Les morceaux restent à écrire."""
    w = BANDE[0]
    return {"nom": dossier.name, "sortie": f"../../Export/{dossier.name}-9x16-remotion.mp4", "source": prise.as_posix(),
            "_note": f"Prise : voir mots_mix.json (source). Bande {w} x {BANDE[1]} de l'image 4K (x de {BANDE[2]} à {BANDE[2] + w}). "
                     "Canal c0 = la question (hors champ), c1 = Martin. Série interview : question à vitesse normale, sans musique (Martin, 08/12/2026). "
                     f"Scène : remotion/src/videos/{dossier.name}.tsx (dépôt monteur-ia).",
            "largeur": w, "hauteur": BANDE[1], "zones": {"haut": 960},
            "visage": {"z": round(w / 1080, 4), "yf": 1190}, "plein": {"z": round(1.4 * w / 1080, 4), "yf": 640},
            "tete": {"cheveux": 110, "menton": 175}, "mots": "mots_mix.json", "morceaux": []}


def main():
    if len(sys.argv) < 4 or "--dossier" not in sys.argv:
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    rush, debut, fin = Path(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
    dossier = Path(sys.argv[sys.argv.index("--dossier") + 1]).resolve()
    dossier.mkdir(parents=True, exist_ok=True)
    prise = Path(tempfile.gettempdir()) / f"monteur-{dossier.name}" / "prise.mp4"
    prise.parent.mkdir(parents=True, exist_ok=True)
    if not prise.exists() or "--refaire" in sys.argv:
        convertir(rush, debut, fin, prise)
    src = json.loads((dossier_rush(rush) / "mots_mix.json").read_text(encoding="utf-8"))
    note = f"{rush.name}, de {debut:.1f} à {fin:.1f} s ; temps de la prise = temps du rush - {debut:.1f}"
    (dossier / "mots_mix.json").write_text(json.dumps({"source": note, "segments": mots_decales(src["segments"], debut, fin)}, ensure_ascii=False, indent=1), encoding="utf-8")
    if not (dossier / "guide.json").exists():
        (dossier / "guide.json").write_text(json.dumps(guide_de_depart(dossier, prise), ensure_ascii=False, indent=1), encoding="utf-8")
    transcrire_c1(prise, dossier)
    print("prise :", prise.as_posix())
    print("écrit :", dossier / "mots_mix.json", "et mots_c1.json")


if __name__ == "__main__":
    main()
