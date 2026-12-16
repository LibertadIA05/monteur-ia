"""Prise d'un clip dans un rush de l'interview au studio (08/12/2026) : les mots du rush, décalés au temps de la prise."""
import prise_rush


def seg(t, mot):
    return {"type": "transcription_segment", "text": f" {mot}", "start": t, "end": t + 0.2}


def test_mots_decales_dans_la_plage():
    segs = [seg(99.0, "avant"), seg(100.3, "un"), seg(150.0, "deux"), seg(160.2, "après")]
    res = prise_rush.mots_decales(segs, 100.0, 160.0)
    assert [s["text"].strip() for s in res] == ["un", "deux"]
    assert res[0]["start"] == 0.3 and res[1]["end"] == 50.2


def test_dossier_du_rush_d_apres_son_nom():
    assert prise_rush.dossier_rush("C:/x/DJI_20000429085352_0010_D.MP4").name == "rush-0010"
    assert prise_rush.dossier_rush("DJI_20000429092137_0011_D.MP4").name == "rush-0011"
