"""Contrôle de la vidéo montée : format, durée, volume, pauses, planche (1 image/s), retranscription du son (ENTENDU) face au texte prévu (PRÉVU).
Usage : python controler.py <dossier vidéo ou guide.json>
Retranscription par voix.py (Mistral si la clé est posée, sinon Whisper sur la machine) ; en cas d'échec, le contrôle continue sans elle."""
import difflib
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import sous_titres
import timeline
import voix


def mesurer(mp4):
    """Volume intégré (LUFS), crête (dBFS), silences de plus de 0,25 s."""
    vol = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    sil = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "silencedetect=noise=-35dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    return (float(re.findall(r"I:\s+(-?[\d.]+) LUFS", vol)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", vol)[-1]),
            list(zip(re.findall(r"silence_start: ([\d.]+)", sil), re.findall(r"silence_duration: ([\d.]+)", sil))))


def retranscrire(mp3):
    try:
        return voix.transcrire(mp3, mots=False).get("text"), None
    except Exception as e:  # réseau, modèle absent, délai…
        return None, str(e)[:120]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    clip = timeline.lire_guide(sys.argv[1])
    mp4 = clip["_sortie"]
    d = timeline.dossier_travail(clip, tempfile.gettempdir()) / "controle"
    d.mkdir(parents=True, exist_ok=True)
    verdicts = []
    print(mp4)
    sonde = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate:format=duration,size", "-of", "compact", str(mp4)], capture_output=True, text=True).stdout
    print(sonde)
    verdicts.append(("format 1080x1920, 30 i/s", "width=1080" in sonde and "height=1920" in sonde and "r_frame_rate=30/1" in sonde))
    duree = float(re.search(r"duration=([\d.]+)", sonde).group(1))
    verdicts.append((f"durée {duree:.1f} s (30 à 60 s conseillé)", 25 <= duree <= 65))
    lufs, crete, silences = mesurer(mp4)
    print("I", lufs, "LUFS ; crête", crete, "dBFS")
    print("silences de plus de 0,25 s (début, durée) :", silences)
    verdicts.append((f"volume {lufs} LUFS (cible -14)", abs(lufs + 14) <= 1))
    verdicts.append((f"crête {crete} dBFS (au plus -1)", crete <= -1))
    verdicts.append((f"aucune pause de plus de 0,25 s ({len(silences)} trouvée(s))", not silences))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf", "fps=1,scale=216:-1,tile=10x7", "-frames:v", "1", str(d / "video.jpg")], check=True)
    print("planche :", d / "video.jpg")
    mp3 = d / "controle.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vn", "-ac", "1", "-ar", "16000", "-b:a", "48k", str(mp3)], check=True)
    entendu, erreur = retranscrire(mp3)
    prevu = sous_titres.texte_prevu(clip)
    print("PRÉVU :", prevu)
    if entendu is None:
        print("ENTENDU : indisponible (", erreur, ") — contrôle du texte non fait")
    else:
        print("ENTENDU :", entendu)
        norm = lambda s: re.sub(r"[^a-z0-9 ]", "", sous_titres.norm(s) and " ".join(sous_titres.norm(w) for w in s.split()))
        ratio = difflib.SequenceMatcher(None, norm(entendu), norm(prevu), autojunk=False).ratio()
        verdicts.append((f"voix entendue proche du texte prévu (ressemblance {ratio:.0%})", ratio >= .85))
    print()
    for texte, ok in verdicts:
        print(("OK      " if ok else "A VOIR  ") + texte)


if __name__ == "__main__":
    main()
