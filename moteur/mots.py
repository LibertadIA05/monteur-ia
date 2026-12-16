"""Affiche les mots de la transcription avec leur temps, entre deux bornes.
Usage : python mots.py <dossier vidéo ou guide.json> 19 23 [55 66 ...]"""
import json
import sys
from pathlib import Path

import timeline

clip = timeline.lire_guide(sys.argv[1])
segs = json.loads(timeline.chemin_mots(clip, "mix").read_text(encoding="utf-8"))["segments"]
b = [float(x) for x in sys.argv[2:]]
for a, z in zip(b[::2], b[1::2]):
    print(f"--- {a}-{z}")
    print(" ".join(f"{s['text'].strip()}[{s['start']:.2f}-{s['end']:.2f}]" for s in segs if a <= s["start"] <= z))
