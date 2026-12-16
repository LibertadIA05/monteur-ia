import subprocess

from PIL import Image

import monter


def test_capture_image(tmp_path):
    Image.new("RGB", (640, 360), (200, 100, 50)).save(tmp_path / "ecran.png")
    sbc = {"chapitres": [{"blocs": [{"bloc": "capture", "fichier": "ecran.png", "_id": "c0b0"}]}]}
    monter.preparer_captures(sbc, {"_dossier": tmp_path}, tmp_path / "travail")
    b = sbc["chapitres"][0]["blocs"][0]
    assert (b["_n"], b["_w"], b["_h"]) == (1, 640, 360) and b["_url"].startswith("file:")


def test_capture_video_vitesse_et_bornes(tmp_path):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc=size=320x240:rate=30:duration=3", "-pix_fmt", "yuv420p", str(tmp_path / "ecran.mp4")], check=True)
    sbc = {"chapitres": [{"blocs": [{"bloc": "capture", "fichier": "ecran.mp4", "debut": 1, "fin": 3, "vitesse": 2, "_id": "c0b0"}]}]}
    monter.preparer_captures(sbc, {"_dossier": tmp_path}, tmp_path / "travail")
    b = sbc["chapitres"][0]["blocs"][0]
    assert abs(b["_n"] - 30) <= 2  # 2 s de capture à vitesse 2 = 1 s = 30 images
    assert (b["_w"], b["_h"]) == (320, 240) and b["_ext"] == ".jpg"
