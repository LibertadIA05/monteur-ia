"""Transcription au mot de la prise (API Mistral, Voxtral), son mélangé en mono.
Usage : python transcrire.py <prise.mp4> --dossier <dossier vidéo> [--vocab "CV,auxiliaire,remplacements"]
Écrit mots_mix.json et transcription-lisible.txt dans le dossier de la vidéo (l'ancien mots_mix.json est mis de côté en .bak-AAAAMMJJ-HHMM).
Clé : variable d'environnement MISTRAL_API_KEY. Le vocabulaire (noms propres, termes métier) aide la reconnaissance."""
import json
import os
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

import httpx


def option(nom, defaut=None):
    return sys.argv[sys.argv.index(nom) + 1] if nom in sys.argv else defaut


def lignes_lisibles(segs):
    """Une ligne par blanc de plus de 0,7 s."""
    lignes, cour, debut = [], [], None
    for i, s in enumerate(segs):
        if cour and s["start"] - segs[i - 1]["end"] > 0.7:
            lignes.append(f"[{debut:7.2f}-{segs[i - 1]['end']:7.2f}] " + " ".join(cour))
            cour = []
        if not cour:
            debut = s["start"]
        cour.append(s["text"].strip())
    if cour:
        lignes.append(f"[{debut:7.2f}-{segs[-1]['end']:7.2f}] " + " ".join(cour))
    return lignes


def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit(__doc__)
    cle = (os.environ.get("MISTRAL_API_KEY") or "").strip()
    if not cle:
        sys.exit("MISTRAL_API_KEY absente")
    video = sys.argv[1]
    dossier = Path(option("--dossier", ".")).resolve()
    vocab = [v.strip() for v in (option("--vocab", "") or "").split(",") if v.strip()]
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / "mix.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-b:a", "48k", str(mp3)], check=True)
        champs = [("model", "voxtral-mini-latest"), ("timestamp_granularities", "word"), ("language", "fr")] + [("context_bias", m) for m in vocab]
        with mp3.open("rb") as f:
            rep = httpx.post("https://api.mistral.ai/v1/audio/transcriptions", headers={"Authorization": f"Bearer {cle}"},
                             files=[(k, (None, v)) for k, v in champs] + [("file", (mp3.name, f, "audio/mpeg"))], timeout=600)
    if rep.status_code != 200:
        sys.exit(f"HTTP {rep.status_code} {rep.text[:300]}")
    donnees = rep.json()
    cible = dossier / "mots_mix.json"
    if cible.exists():
        cible.rename(cible.with_name(cible.name + datetime.now().strftime(".bak-%Y%m%d-%H%M")))
    cible.write_text(json.dumps(donnees, ensure_ascii=False, indent=1), encoding="utf-8")
    segs = donnees.get("segments", [])
    print("ok", len(segs), "mots ; fin", segs[-1]["end"] if segs else "-")
    lisible = dossier / "transcription-lisible.txt"
    lisible.write_text("\n".join(lignes_lisibles(segs)), encoding="utf-8")
    print(lisible)


if __name__ == "__main__":
    main()
