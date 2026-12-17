"""Prépare la prise d'une vidéo : téléchargement depuis A-roll, conversion en 1080x1920 à 30 i/s (HDR ramené en SDR avec la
courbe du moteur), plusieurs prises mises bout à bout, puis transcription (moteur/transcrire.py). Sans Claude : sur le serveur
d'une vidéo, ça tourne avant lui (le décodage de la 4K prend 2 à 3 fois la durée de la prise sur 2 cœurs).

  python outils/preparer_prise.py --plan travail/plan.json --video R-20261215-2
  python outils/preparer_prise.py --dossier <V> --prises a.mov,b.mov [--vocab "SAAD,CV"] [--sans-transcription]

Écrit <V>/prise.mp4, <V>/prise.json (les prises, HDR, la commande pour refaire), et avec la transcription
<V>/mots_mix.json et <V>/transcription-lisible.txt. Les prises téléchargées restent dans travail/aroll/."""
import json
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE / "moteur"))
sys.path.insert(0, str(RACINE / "outils"))
from monter import HDR_SDR  # noqa: E402

AROLL = "03-MARKETING/Scripts contenu/Monteur IA/A-roll"
HDR_COURBES = {"arib-std-b67", "smpte2084"}


def est_hdr(sonde):
    return any(s.get("codec_type") == "video" and s.get("color_transfer") in HDR_COURBES for s in sonde.get("streams", []))


def filtre(hdr):
    base = "scale=1080:1920:flags=lanczos,fps=30"
    return f"{HDR_SDR},{base}" if hdr else base


def commande_conversion(entree, sortie, hdr):
    return ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(entree), "-map", "0:v:0", "-map", "0:a:0", "-vf", filtre(hdr),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "30", "-c:a", "copy", str(sortie)]


def sonder(chemin):
    sortie = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,color_transfer:format=duration", "-of", "json",
                             str(chemin)], capture_output=True, text=True, check=True).stdout
    return json.loads(sortie)


def telecharger(noms, dossier, kdrive):
    dossier = Path(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    chemins = []
    for nom in noms:
        cible = dossier / nom
        if not cible.exists():
            debut = time.time()
            kdrive.telecharger(f"{AROLL}/{nom}", dossier)
            print(f"téléchargée : {nom} ({time.time() - debut:.0f} s)", flush=True)
        chemins.append(cible)
    return chemins


def preparer(dossier, prises, vocab="", transcrire=True):
    dossier, prises = Path(dossier), [Path(p) for p in prises]
    dossier.mkdir(parents=True, exist_ok=True)
    hdr = [est_hdr(sonder(p)) for p in prises]
    debut = time.time()
    if len(prises) == 1:
        subprocess.run(commande_conversion(prises[0], dossier / "prise.mp4", hdr[0]), check=True)
    else:
        parts = []
        for k, (p, h) in enumerate(zip(prises, hdr), 1):
            parts.append(dossier / f".prise-{k}.mp4")
            subprocess.run(commande_conversion(p, parts[-1], h), check=True)
        liste = dossier / ".prises.txt"
        liste.write_text("".join(f"file '{x.name}'\n" for x in parts), encoding="utf-8")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste.name, "-c", "copy", "prise.mp4"],
                       cwd=dossier, check=True)
        for x in [*parts, liste]:
            x.unlink()
    conversion = time.time() - debut
    print(f"conversion : {conversion:.0f} s{' (HDR ramené en SDR)' if any(hdr) else ''}", flush=True)
    info = {"prises": [p.name for p in prises], "hdr": any(hdr), "filtre": filtre(any(hdr)),
            "duree": round(float(sonder(dossier / "prise.mp4")["format"]["duration"]), 2),
            "fait_le": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"), "secondes_conversion": round(conversion),
            "refaire": f"python outils/preparer_prise.py --dossier {dossier.as_posix()} --prises {','.join(p.name for p in prises)} --sans-transcription"}
    if transcrire:
        debut = time.time()
        subprocess.run([sys.executable, "transcrire.py", str((dossier / "prise.mp4").resolve()), "--dossier", str(dossier.resolve()),
                        "--vocab", vocab], cwd=RACINE / "moteur", check=True)
        info["secondes_transcription"] = round(time.time() - debut)
        print(f"transcription : {info['secondes_transcription']} s", flush=True)
    (dossier / "prise.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
    return info


def option(argv, nom, defaut=None):
    return argv[argv.index(nom) + 1] if nom in argv else defaut


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    import kdrive
    if "--plan" in argv:
        import plan
        d = plan.lire(option(argv, "--plan"))
        v = plan.video(d, option(argv, "--video"))
        dossier, noms, vocab, transcrire = Path(plan.dossier(v["id"])), v["prises"], v["vocab"], True
    else:
        dossier = Path(option(argv, "--dossier"))
        noms = [n for n in option(argv, "--prises", "").split(",") if n]
        vocab, transcrire = option(argv, "--vocab", ""), "--sans-transcription" not in argv
    prises = telecharger(noms, Path("travail/aroll"), kdrive.depuis_env())
    print(json.dumps(preparer(dossier, prises, vocab, transcrire), ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
