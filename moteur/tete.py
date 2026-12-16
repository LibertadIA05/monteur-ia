"""Centre de la tête par morceau (cx, cy), si OpenCV est installé (pip install opencv-python). Sinon : réglage à la main avec
monter.py <guide> --tetes (cliché de chaque morceau avec une croix sur le repère du guide). Non testé sans OpenCV."""
import subprocess
import tempfile
from pathlib import Path


def disponible():
    try:
        import cv2  # noqa: F401
        return True
    except ImportError:
        return False


def centre_tete(source, t):
    """(cx, cy) en pixels de la prise, ou None. Détection Haar du visage de face, le plus grand visage."""
    import cv2
    png = Path(tempfile.gettempdir()) / "monteur-tete.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", source, "-frames:v", "1", str(png)], check=True)
    im = cv2.imread(str(png))
    if im is None:
        return None
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    echelle = 960 / g.shape[1]
    petit = cv2.resize(g, None, fx=echelle, fy=echelle)
    det = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    visages = det.detectMultiScale(petit, 1.1, 5, minSize=(80, 80))
    if len(visages) == 0:
        return None
    x, y, w, h = max(visages, key=lambda v: v[2] * v[3])
    return round((x + w / 2) / echelle), round((y + h / 2) / echelle)
