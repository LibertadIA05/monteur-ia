"""Préparation d'une prise sur son serveur : conversion en 1080x1920 à 30 i/s (HDR ramené en SDR), puis transcription."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import preparer_prise as pp  # noqa: E402

AVEC_FFMPEG = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg absent")


def test_hdr_reconnu():
    assert pp.est_hdr({"streams": [{"codec_type": "video", "color_transfer": "arib-std-b67"}]})
    assert pp.est_hdr({"streams": [{"codec_type": "video", "color_transfer": "smpte2084"}]})
    assert not pp.est_hdr({"streams": [{"codec_type": "video", "color_transfer": "bt709"}]})
    assert not pp.est_hdr({"streams": [{"codec_type": "audio"}]})


def test_filtre_et_commande():
    assert pp.filtre(False) == "scale=1080:1920:flags=lanczos,fps=30"
    assert pp.filtre(True).startswith(pp.HDR_SDR + ",scale=1080:1920")
    c = pp.commande_conversion("a.mov", "b.mp4", False)
    assert c[:2] == ["ffmpeg", "-nostdin"] and c[-1] == "b.mp4"
    assert c[c.index("-vf") + 1] == pp.filtre(False)
    for attendu in (["-c:v", "libx264"], ["-preset", "veryfast"], ["-crf", "16"], ["-g", "30"], ["-c:a", "copy"]):
        i = c.index(attendu[0])
        assert c[i:i + 2] == attendu


def faux_mov(chemin, secondes, frequence):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"testsrc2=size=360x640:rate=25:duration={secondes}",
                    "-f", "lavfi", "-i", f"sine=frequency={frequence}:duration={secondes}", "-c:v", "libx264", "-preset", "ultrafast",
                    "-c:a", "aac", "-shortest", str(chemin)], check=True)
    return chemin


def sonde(chemin):
    return json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration",
                                      "-of", "json", str(chemin)], capture_output=True, text=True, check=True).stdout)


@AVEC_FFMPEG
def test_une_prise(tmp_path):
    p = faux_mov(tmp_path / "20261215_170432_0000.mov", 2, 440)
    v = tmp_path / "jours" / "2026-12-15" / "R-20261215-2"
    info = pp.preparer(v, [p], vocab="", transcrire=False)
    s = sonde(v / "prise.mp4")
    video = next(x for x in s["streams"] if x["codec_type"] == "video")
    assert (video["width"], video["height"], video["r_frame_rate"]) == (1080, 1920, "30/1")
    assert abs(float(s["format"]["duration"]) - 2) < 0.15
    assert info["prises"] == ["20261215_170432_0000.mov"] and info["hdr"] is False
    assert json.loads((v / "prise.json").read_text(encoding="utf-8"))["refaire"].startswith("python outils/preparer_prise.py --dossier")
    assert sorted(f.name for f in v.iterdir()) == ["prise.json", "prise.mp4"]


@AVEC_FFMPEG
def test_deux_prises_bout_a_bout(tmp_path):
    a, b = faux_mov(tmp_path / "a.mov", 2, 440), faux_mov(tmp_path / "b.mov", 1, 660)
    v = tmp_path / "R-20261215-3"
    pp.preparer(v, [a, b], vocab="", transcrire=False)
    assert abs(float(sonde(v / "prise.mp4")["format"]["duration"]) - 3) < 0.2
    assert sorted(f.name for f in v.iterdir()) == ["prise.json", "prise.mp4"]


def test_telecharger_saute_ce_qui_est_deja_la(tmp_path):
    (tmp_path / "deja.mov").write_bytes(b"x")

    class FauxKdrive:
        def __init__(self):
            self.demandes = []

        def telecharger(self, chemin, dossier):
            self.demandes.append(chemin)
            cible = Path(dossier) / chemin.rsplit("/", 1)[1]
            cible.write_bytes(b"y")
            return cible

    k = FauxKdrive()
    chemins = pp.telecharger(["deja.mov", "neuve.mov"], tmp_path, k)
    assert k.demandes == [pp.AROLL + "/neuve.mov"]
    assert [c.name for c in chemins] == ["deja.mov", "neuve.mov"]
