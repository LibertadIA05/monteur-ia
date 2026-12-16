"""Détoure la tête de Martin sur un fond de mur clair (sans IA : le mur est gris peu saturé ; cheveux, peau et t-shirt ne le sont pas).
Usage : python detourer.py <image.png> <sortie.png> [y_coupe]
Écrit un PNG transparent : la tête (jusqu'au cou), contour blanc épais, recadré."""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src = Image.open(sys.argv[1]).convert("RGB")
a = np.asarray(src).astype(int)
H, W, _ = a.shape
mx, mn = a.max(axis=2), a.min(axis=2)
sat = mx - mn
mur = (sat < 30) & (mx > 105)

# fond relié au bord : remplissage depuis le haut et les côtés
img = Image.fromarray(np.where(mur, 255, 0).astype(np.uint8))
img = img.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))  # ferme les petites fuites
for x in range(0, W, 40):
    if img.getpixel((x, 2)) == 255:
        ImageDraw.floodfill(img, (x, 2), 128)
for y in range(0, H, 40):
    for x in (2, W - 3):
        if img.getpixel((x, y)) == 255:
            ImageDraw.floodfill(img, (x, y), 128)
fond = np.asarray(img) == 128
perso = ~fond

# haut des cheveux et col du t-shirt (colonnes du centre)
centre = perso[:, W // 2 - 150: W // 2 + 150].mean(axis=1)
haut = int(np.argmax(centre > 0.3))
noir = ((mx < 50).astype(float)[:, W // 2 - 100: W // 2 + 100]).mean(axis=1)
col = haut + 500 + int(np.argmax(noir[haut + 500:] > 0.6))
coupe = int(sys.argv[3]) if len(sys.argv) > 3 else col + 40

# la tête seule : au-dessus de la coupe, bas arrondi
lignes = np.where(perso[haut: coupe].any(axis=1))[0]
cols = np.where(perso[haut:coupe - 200].any(axis=0))[0]
cx = (cols.min() + cols.max()) // 2
ell = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(ell)
rx = (cols.max() - cols.min()) // 2 + 30
d.rectangle([0, 0, W, coupe - 220], fill=255)
d.ellipse([cx - rx, haut - 400, cx + rx, coupe], fill=255)
masque = Image.fromarray((perso * 255).astype(np.uint8))
masque = Image.fromarray(np.minimum(np.asarray(masque), np.asarray(ell)))
# une seule pièce : la tête (supprime les taches du mur restées isolées)
masque = masque.point(lambda v: 255 if v > 127 else 0)
ImageDraw.floodfill(masque, (int(cx), haut + 300), 128)
masque = masque.point(lambda v: 255 if v == 128 else 0)
masque = masque.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6))

# contour blanc épais et ombre douce
contour = masque.filter(ImageFilter.MaxFilter(29)).filter(ImageFilter.GaussianBlur(1.5))
ombre = contour.filter(ImageFilter.GaussianBlur(18))
toile = Image.new("RGBA", (W, H), (0, 0, 0, 0))
toile.paste(Image.new("RGBA", (W, H), (0, 0, 0, 70)), (0, 14), ombre)
toile.paste(Image.new("RGBA", (W, H), (255, 255, 255, 255)), (0, 0), contour)
tete = src.convert("RGBA")
tete.putalpha(masque)
toile = Image.alpha_composite(toile, tete)
boite = contour.getbbox()
toile.crop((max(boite[0] - 30, 0), max(boite[1] - 30, 0), min(boite[2] + 30, W), min(boite[3] + 50, H))).save(sys.argv[2])
print("haut", haut, "col", col, "coupe", coupe, "boite", boite)
