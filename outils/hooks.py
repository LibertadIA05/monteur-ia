"""Le début de chaque prise, pour reconnaître les vidéos au premier temps du montage (le plan), sans tout transcrire.

  python outils/hooks.py <prise>... [--secondes 60] [--vocab "SAAD,CV"]

Pour chaque prise : sa durée, HDR ou non, et les mots dits pendant ses premières secondes (Whisper sur le serveur, chargé
une fois ; Mistral si MISTRAL_API_KEY est posée). Les faux départs y sont : le hook est la dernière version de la phrase."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE / "moteur"))
sys.path.insert(0, str(RACINE / "outils"))


def debut_du_texte(segments, secondes):
    morceaux, precedent = [], None
    for s in segments:
        if s["start"] >= secondes:
            break
        if precedent is None or s["start"] - precedent > 2:
            morceaux.append(f"[{s['start']:.1f}]")
        morceaux.append(s["text"].strip())
        precedent = s["end"]
    return " ".join(morceaux)


def option(argv, nom, defaut=None):
    return argv[argv.index(nom) + 1] if nom in argv else defaut


def main(argv):
    prises = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in ("--secondes", "--vocab"))]
    if not prises:
        print(__doc__)
        return 0
    import voix
    from preparer_prise import est_hdr, sonder
    secondes = float(option(argv, "--secondes", 60))
    vocab = [v for v in (option(argv, "--vocab", "") or "").split(",") if v]
    modele = None if os.environ.get("MISTRAL_API_KEY") else voix._whisper(voix.MODELE_WHISPER)
    for p in prises:
        s = sonder(p)
        with tempfile.TemporaryDirectory() as tmp:
            mp3 = Path(tmp) / "debut.mp3"
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-t", str(secondes), "-i", p, "-map", "0:a:0", "-ac", "1", "-ar", "16000",
                            "-b:a", "48k", str(mp3)], check=True)
            donnees = voix.transcrire(mp3, vocab) if modele is None else voix.par_whisper(mp3, vocab, fabrique=lambda _n: modele)
        print(f"== {Path(p).name} · {float(s['format']['duration']):.0f} s · {'HDR' if est_hdr(s) else 'SDR'}")
        print(debut_du_texte(donnees.get("segments", []), secondes), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
