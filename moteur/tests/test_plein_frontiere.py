"""Calque et vidéo alignés à l'image près (04/12/2026).
Sur R-20261204-9, l'image 141 (sortie du hook en plein écran, accéléré x1,25) montrait la vidéo déjà en partage sous le calque
encore en plein écran : haut noir. Cause : après les morceaux accélérés, l'horodatage d'une image de la vidéo tombait juste avant
celui du calque, qui prenait alors son image précédente. Ce test superpose un calque dont chaque image porte son numéro (gris)
sur une vidéo montée comme le moteur la monte, et vérifie que l'image k de la sortie montre l'image k du calque."""
import shutil
import subprocess

import numpy as np
import pytest

import monter

pytestmark = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg absent")

# les morceaux du début de R-20261204-9 : le hook en deux parties accélérées, puis la suite à vitesse normale
TL = {"morceaux": [{"n": 95, "vitesse": 1.25, "debut": 4.54}, {"n": 46, "vitesse": 1.25, "debut": 8.9},
                   {"n": 151, "vitesse": 1, "debut": 19.04}, {"n": 139, "vitesse": 1, "debut": 28.04}]}
PAS = 4  # gris du calque = 16 + PAS × (numéro de l'image modulo 50)


def numeros_vus(sync):
    entrees = []
    for m in TL["morceaux"]:
        entrees += ["-ss", f"{m['debut']:.3f}", "-t", f"{m['n'] * monter.FD * m['vitesse'] + 0.3:.3f}", "-f", "lavfi", "-i", "testsrc2=size=64x64:rate=30:duration=40"]
    total = sum(m["n"] for m in TL["morceaux"])
    entrees += ["-f", "lavfi", "-i", f"color=c=black:s=64x64:r=30:d={total / 30:.4f},format=gray,geq=lum=16+{PAS}*mod(N\\,50)"]
    fc = ";".join(monter.graphe_video(TL, lambda m: "scale=64:64", sync=sync))
    r = subprocess.run(["ffmpeg", "-v", "error", *entrees, "-filter_complex", fc + ";[vs]format=gray[g]", "-map", "[g]", "-f", "rawvideo", "-"],
                       capture_output=True, check=True)
    images = np.frombuffer(r.stdout, np.uint8).reshape(-1, 64, 64)
    return [int(round((float(im.mean()) - 16) / PAS)) % 50 for im in images], total


def test_le_calque_suit_la_video_a_l_image_pres():
    vus, total = numeros_vus(sync=True)
    assert len(vus) >= total
    decales = [k for k in range(total) if vus[k] != k % 50]
    assert not decales, f"images où le calque n'est pas le bon : {decales[:10]}"


# ---- côté calque : comparer des numéros d'image, pas des secondes flottantes (R-20261204-5, image 535) ----

pw = pytest.importorskip("playwright.sync_api")


@pytest.fixture(scope="module")
def page():
    with pw.sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto((monter.ICI / "scenes" / "moteur.html").as_uri())
        yield pg
        b.close()


def _cumul(ns):
    t = 0.0
    for n in ns:
        t += n * monter.FD
    return t


def test_sortie_de_plein_ecran_a_l_image_pres(page):
    debut, fin = _cumul([114, 59, 49, 34, 86, 74]), _cumul([114, 59, 49, 34, 86, 74, 119])
    assert fin > 535 / 30  # la somme flottante dépasse l'image 535 : c'était le haut noir de R-5
    page.evaluate(f"TL = {{pleins: [[{debut!r}, {fin!r}]], fin: 60}}")
    assert page.evaluate("enPlein(534/30)") is True
    assert page.evaluate("enPlein(535/30)") is False


def test_plan_de_fin_a_l_image_pres(page):
    fin = _cumul([114, 59, 49, 34, 86, 74, 119])
    page.evaluate(f"TL = {{pleins: [], fin: {fin!r}}}")
    assert page.evaluate("finAtteinte(534/30)") is False
    assert page.evaluate("finAtteinte(535/30)") is True
