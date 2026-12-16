"""Essai de rendu complet, sans IA ni clé : l'exemple « 30 CV en attente » monté sur une prise de synthèse (mire 4K + son),
pour prouver qu'une machine sait monter (polices, navigateur, ffmpeg) et mesurer le temps d'un rendu.

Usage : python outils/essai_rendu.py [dossier de sortie]   (défaut : <Temp>/essai-monteur)
Écrit <sortie>/export/essai-9x16.mp4 et <sortie>/apercu.jpg, et affiche la durée de chaque étape."""
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

DEPOT = Path(__file__).resolve().parent.parent
MOTEUR = DEPOT / "moteur"
EXEMPLE = MOTEUR / "exemples" / "cv-en-attente"
FILTRES = ("zscale", "tonemap", "loudnorm", "atempo")


def etape(nom, cmd, **kw):
    t = time.time()
    subprocess.run(cmd, check=True, **kw)
    print(f"[essai] {nom} : {time.time() - t:.0f} s", flush=True)


def main():
    sortie = Path(sys.argv[1] if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "essai-monteur").resolve()
    filtres = subprocess.run(["ffmpeg", "-hide_banner", "-filters"], capture_output=True, text=True, check=True).stdout
    manquants = [f for f in FILTRES if f" {f} " not in filtres]
    if manquants:
        sys.exit(f"ffmpeg sans les filtres : {', '.join(manquants)}")
    if sortie.exists():
        shutil.rmtree(sortie)
    shutil.copytree(EXEMPLE, sortie)
    guide = json.loads((sortie / "guide.json").read_text(encoding="utf-8"))
    duree = max(m["fin"] for m in guide["morceaux"]) + 2
    guide.update({"source": "prise.mp4", "sortie": "export/essai-9x16.mp4"})
    (sortie / "guide.json").write_text(json.dumps(guide, ensure_ascii=False, indent=1), encoding="utf-8")
    etape("prise de synthèse", ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"testsrc2=size={guide['largeur']}x{guide['hauteur']}:rate=30",
                                # un son qui respire comme une voix (3 creux brefs par seconde) : un son continu serait lu comme un silence
                                "-f", "lavfi", "-i", "aevalsrc=0.4*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*3*t)):s=48000", "-t", f"{duree:.2f}",
                                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "30", "-pix_fmt", "yuv420p",
                                "-c:a", "aac", "-shortest", str(sortie / "prise.mp4")])
    etape("vérification du storyboard", [sys.executable, "monter.py", str(sortie), "--verifier"], cwd=MOTEUR)
    etape("aperçu", [sys.executable, "monter.py", str(sortie), "--apercu", "2,20,60,120"], cwd=MOTEUR)
    planche = Path(tempfile.gettempdir()) / f"monteur-{guide['nom']}" / "images" / "apercu.jpg"
    if planche.is_file():
        shutil.copy(planche, sortie / "apercu.jpg")
    etape("rendu complet", [sys.executable, "monter.py", str(sortie)], cwd=MOTEUR)
    video = sortie / "export" / "essai-9x16.mp4"
    if not video.is_file():
        sys.exit("pas d'export")
    info = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                           "-of", "json", str(video)], capture_output=True, text=True, check=True).stdout
    info = json.loads(info)
    print("[essai] export :", video, info, flush=True)
    if float(info["format"]["duration"]) < 30:
        sys.exit(f"export trop court ({info['format']['duration']} s) : les morceaux ont été coupés comme des silences")


if __name__ == "__main__":
    main()
