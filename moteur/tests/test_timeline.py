import json

import pytest

import timeline


def clip_de_test():
    return {"morceaux": [
        {"debut": 1.0, "fin": 3.0, "canal": "mix", "cx": 1, "cy": 2, "sous_titres": [[1.0, "Un {O}chat{B} dort."]]},
        {"debut": 10.0, "fin": 12.0, "canal": "mix", "cx": 1, "cy": 2, "plein_ecran": True, "sous_titres": [[10.0, "Fin."]]},
    ]}


def mots(m):
    return [{"text": "Un", "start": m["debut"], "end": m["debut"] + .2}, {"text": "chat", "start": m["debut"] + .5, "end": m["debut"] + .8}]


def test_construire_total_et_fin():
    tl = timeline.construire(clip_de_test(), lambda m: [(m["debut"], m["fin"])], mots)
    assert tl["total"] == pytest.approx(4.0, abs=1 / 30)
    assert tl["fin"] == pytest.approx(2.0, abs=1 / 30)  # le plein écran commence où finit le premier morceau
    assert sum(m["n"] for m in tl["morceaux"]) == round(4.0 * 30)


def test_construire_coupe_les_pauses():
    tl = timeline.construire(clip_de_test(), lambda m: [(m["debut"], m["debut"] + .5), (m["debut"] + 1.0, m["fin"])], mots)
    assert len(tl["morceaux"]) == 4
    assert tl["total"] == pytest.approx(2 * (.5 + 1.0), abs=.1)


def test_mots_et_groupes_dans_le_temps_de_sortie():
    tl = timeline.construire(clip_de_test(), lambda m: [(m["debut"], m["fin"])], mots)
    plat = timeline.mots_a_plat(tl)
    assert [m["mot"] for m in plat] == ["Un", "chat", "dort.", "Fin."]
    ts = [m["t"] for m in plat]
    assert ts == sorted(ts) and ts[0] == pytest.approx(0.0, abs=.05)
    assert plat[3]["t"] >= 2.0 - 1 / 30
    for g in tl["groupes"]:
        assert g["fin"] >= g["debut"]


def test_morceau_vide_refuse():
    with pytest.raises(ValueError):
        timeline.construire(clip_de_test(), lambda m: [], mots)


def test_source_au_temps():
    tl = timeline.construire(clip_de_test(), lambda m: [(m["debut"], m["fin"])], mots)
    m, ts = timeline.source_au_temps(tl, 2.5)
    assert m["debut"] == 10.0 and ts == pytest.approx(10.5, abs=.04)


def test_lire_guide_chemins_par_defaut(tmp_path):
    g = {"source": "prise.mp4", "largeur": 10, "hauteur": 20, "visage": {}, "plein": {}, "morceaux": []}
    (tmp_path / "guide.json").write_text(json.dumps(g), encoding="utf-8")
    clip = timeline.lire_guide(tmp_path)
    assert clip["nom"] == tmp_path.name
    assert clip["_sortie"] == tmp_path.resolve() / "export" / f"{tmp_path.name}-9x16.mp4"
    assert clip["source"].endswith("prise.mp4")
    g["sortie"] = "../ailleurs/x.mp4"
    g["suffixe"] = "-v2"
    (tmp_path / "guide.json").write_text(json.dumps(g), encoding="utf-8")
    assert timeline.lire_guide(tmp_path / "guide.json")["_sortie"].name == "x.mp4"


def test_lire_guide_champ_manquant(tmp_path):
    (tmp_path / "guide.json").write_text("{}", encoding="utf-8")
    with pytest.raises(ValueError):
        timeline.lire_guide(tmp_path)


def clip_pleins():
    base = {"canal": "mix", "cx": 1, "cy": 2}
    return {"morceaux": [
        {**base, "debut": 0.0, "fin": 2.0, "sous_titres": [[0.0, "Un chat."]]},
        {**base, "debut": 5.0, "fin": 6.0, "plein": True, "sous_titres": [[5.0, "Plein un."]]},
        {**base, "debut": 7.0, "fin": 8.0, "plein": True, "sous_titres": [[7.0, "Plein deux."]]},
        {**base, "debut": 9.0, "fin": 11.0, "sous_titres": [[9.0, "Retour."]]},
        {**base, "debut": 12.0, "fin": 14.0, "plein_ecran": True, "sous_titres": [[12.0, "Fin."]]},
    ]}


def test_moments_plein_fusionnes_et_groupes_marques():
    tl = timeline.construire(clip_pleins(), lambda m: [(m["debut"], m["fin"])], lambda m: [])
    assert len(tl["pleins"]) == 1  # deux morceaux plein qui se suivent = un seul moment
    a, b = tl["pleins"][0]
    assert a == pytest.approx(2.0, abs=1 / 30) and b == pytest.approx(4.0, abs=1 / 30)
    marques = {g["mots"][0]["mot"]: g["plein"] for g in tl["groupes"]}
    assert marques["Plein"] is True and marques["Un"] is False and marques["Retour."] is False
    assert [m["plein"] for m in tl["morceaux"]] == [False, True, True, False, True]  # placement plein aussi pour le plan de fin
    assert tl["fin"] == pytest.approx(6.0, abs=1 / 30)  # le plan de fin n'est pas un moment plein


def test_haut_dans_la_chronologie():
    c = clip_pleins()
    assert timeline.construire(c, lambda m: [(m["debut"], m["fin"])], lambda m: [])["haut"] == 1150
    c["zones"] = {"haut": 960}
    assert timeline.construire(c, lambda m: [(m["debut"], m["fin"])], lambda m: [])["haut"] == 960
