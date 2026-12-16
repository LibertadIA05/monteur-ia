import pytest

import cadrage

BASE = {"largeur": 1080, "hauteur": 1920, "visage": {"z": 1.0, "yf": 1570}, "plein": {"z": 1.0, "yf": 720},
        "morceaux": [{"debut": 1.0, "fin": 3.0, "cx": 540, "cy": 790}, {"debut": 5.0, "fin": 6.0, "cx": 540, "cy": 790, "plein": True}]}


def clip(**kw):
    c = {**BASE, **kw}
    return c


def test_zones_absentes_ancien_partage():
    assert cadrage.haut(clip()) == 1150


def test_zones_presentes():
    assert cadrage.haut(clip(zones={"haut": 960})) == 960


def test_ancien_placement_inchange():
    """Sans zones et en pleine largeur : le même filtre qu'avant (anciennes vidéos remontées pareil)."""
    c = {"largeur": 2160, "hauteur": 3840, "visage": {"z": 1.2, "yf": 1420}, "plein": {"z": 1.0, "yf": 1018}}
    f = cadrage.filtre(c, {"cx": 1350, "cy": 2140, "plein": False})
    assert f == "scale=1296:2304:flags=lanczos,crop=1080:1784:216:0,pad=1080:1920:0:136:color=0x0A0A0A"
    assert cadrage.cadre(c) is None


def test_carte_si_image_plus_petite_que_la_largeur():
    c = clip(zones={"haut": 960}, visage={"z": 0.86, "yf": 1500})
    k = cadrage.cadre(c)
    assert k["r"] == 36
    assert k["x"] == 1080 - (k["x"] + k["w"])  # marge latérale égale à droite et à gauche
    assert k["y"] == 960 + k["x"]  # même marge au-dessus
    assert k["y"] + k["h"] == 1920 - k["x"]
    g = cadrage.geometrie(c, {"cx": 540, "cy": 790, "plein": False})
    assert g["mode"] == "carte" and g["pad"] == (k["x"], k["y"])
    assert g["crop"][0] == k["w"] and g["crop"][1] <= k["h"]
    assert "color=0xF8FAFC" in cadrage.filtre(c, {"cx": 540, "cy": 790, "plein": False})


def test_pas_de_carte_en_plein_ecran_ni_a_pleine_largeur():
    c = clip(zones={"haut": 960}, visage={"z": 0.86, "yf": 1500})
    assert cadrage.geometrie(c, {"cx": 540, "cy": 790, "plein": True})["mode"] == "plein"
    assert cadrage.cadre(clip()) is None


def test_plein_ecran_sans_bande_noire_avec_zones():
    f = cadrage.filtre(clip(zones={"haut": 960}), {"cx": 540, "cy": 820, "plein": True})
    assert "crop=1080:1920:0:0" in f and "pad=1080:1920:0:0:" in f


def test_tete_entiere_dans_la_zone_visage():
    c = clip(zones={"haut": 960}, tete={"cheveux": 550, "menton": 300})
    assert cadrage.verifier_tete(c) == []


def test_tete_coupee_avertit():
    c = clip(zones={"haut": 960}, tete={"cheveux": 550, "menton": 300}, visage={"z": 1.05, "yf": 1480})
    a = cadrage.verifier_tete(c)
    assert a and "tête coupée" in a[0]


def test_menton_coupe_ou_colle():
    c = clip(zones={"haut": 960}, tete={"cheveux": 550, "menton": 400})
    assert any("menton" in x for x in cadrage.verifier_tete(c))


def test_pas_de_verification_sans_tete():
    assert cadrage.verifier_tete(clip()) == []


def test_proposer_cadrage_respecte_l_air():
    p = cadrage.proposer_cadrage({"cheveux": 550, "menton": 300}, 1080, 960)
    assert p["z"] == 1.0
    c = clip(zones={"haut": 960}, tete={"cheveux": 550, "menton": 300}, visage=p)
    assert cadrage.verifier_tete(c) == []
    assert p["yf"] - 550 >= 960 + cadrage.AIR_MIN


def test_proposer_cadrage_tete_trop_haute_passe_en_carte():
    p = cadrage.proposer_cadrage({"cheveux": 700, "menton": 500}, 1080, 960)
    assert p["z"] < 1.0
