"""Plan d'un ticket de montage (travail/plan.json) : une ligne par vidéo, contrôlée avant de lancer un serveur par vidéo."""
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import plan  # noqa: E402


def ecrire(tmp_path, donnees):
    p = tmp_path / "plan.json"
    p.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
    return p


def video(**kw):
    v = {"id": "R-20261215-2", "prises": ["20261215_170432_0000.mov"], "vocab": "LibertadIA,SAAD,DIAGNOSTIC",
         "sujet": "ChatGPT et les miracles", "type": "Conversion", "hook": "Si tu utilises ChatGPT ou Claude",
         "fiche": {"jour": "2026-12-07", "video": "R-20261207-8"}}
    v.update(kw)
    return v


def test_plan_valide_et_ses_ids(tmp_path):
    p = ecrire(tmp_path, {"ticket": 5, "videos": [video(), video(id="R-20261215-3", prises=["20261215_170850_0000.mov"])]})
    d = plan.lire(p)
    assert plan.ids(d) == ["R-20261215-2", "R-20261215-3"]
    assert plan.video(d, "R-20261215-3")["prises"] == ["20261215_170850_0000.mov"]
    assert plan.jour("R-20261207-12") == "2026-12-07"
    assert plan.dossier("R-20261215-2") == "travail/jours/2026-12-15/R-20261215-2"


def test_plan_vide_permis(tmp_path):
    assert plan.ids(plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": []}))) == []


def test_champs_facultatifs(tmp_path):
    d = plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": [{"id": "R-20261215-2", "prises": ["a.mov"]}]}))
    assert plan.video(d, "R-20261215-2")["vocab"] == ""


@pytest.mark.parametrize("mauvais, message", [
    ({"id": "R-2026-12-15-2"}, "id"),
    ({"id": "R-20261215-2; rm -rf /"}, "id"),
    ({"prises": []}, "prises"),
    ({"prises": ["../secret.mov"]}, "prises"),
    ({"prises": ["prise avec espace.mov"]}, "prises"),
    ({"prises": ["notes.txt"]}, "prises"),
    ({"vocab": "SAAD,$(whoami)"}, "vocab"),
    ({"vocab": "deux mots"}, "vocab"),
    ({"fiche": {"jour": "07/12", "video": "R-20261207-8"}}, "fiche"),
    ({"fiche": {"jour": "2026-12-07", "video": "8"}}, "fiche"),
    ({"sujet": "x" * 301}, "sujet"),
])
def test_plan_refuse(tmp_path, mauvais, message):
    with pytest.raises(ValueError, match=message):
        plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": [video(**mauvais)]}))


def test_ids_en_double_refuses(tmp_path):
    with pytest.raises(ValueError, match="deux fois"):
        plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": [video(), video()]}))


def test_trop_de_videos(tmp_path):
    with pytest.raises(ValueError, match="12"):
        plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": [video(id=f"R-20261215-{n}") for n in range(1, 14)]}))


def test_video_inconnue(tmp_path):
    with pytest.raises(KeyError):
        plan.video(plan.lire(ecrire(tmp_path, {"ticket": 5, "videos": [video()]})), "R-20261215-9")


def test_ligne_de_commande(tmp_path, capsys):
    p = ecrire(tmp_path, {"ticket": 5, "videos": [video()]})
    assert plan.main([str(p)]) == 0
    assert json.loads(capsys.readouterr().out) == ["R-20261215-2"]
    assert plan.main([str(p), "--video", "R-20261215-2"]) == 0
    assert json.loads(capsys.readouterr().out)["sujet"] == "ChatGPT et les miracles"
    assert plan.main([str(ecrire(tmp_path, {"videos": "rien"}))]) == 1
    assert "videos" in capsys.readouterr().err


def test_depot_normal_et_essai(tmp_path):
    d = plan.lire(ecrire(tmp_path, {"ticket": 6, "videos": [video()]}))
    assert d["essai"] is False
    assert plan.depot(d, "R-20261215-2") == "03-MARKETING/Scripts contenu/Instagram/jours/2026-12-15/R-20261215-2"
    assert plan.depot(d, "2026-12-15") == "03-MARKETING/Scripts contenu/Instagram/jours/2026-12-15"
    e = plan.lire(ecrire(tmp_path, {"ticket": 6, "essai": True, "videos": [video()]}))
    assert plan.depot(e, "R-20261215-2") == "03-MARKETING/Scripts contenu/Monteur IA/Essais/ticket-6/2026-12-15/R-20261215-2"
    assert plan.depot(e, "2026-12-15") == "03-MARKETING/Scripts contenu/Monteur IA/Essais/ticket-6/2026-12-15"
    with pytest.raises(KeyError):
        plan.depot(e, "../../")


def test_essai_sans_ticket_refuse(tmp_path):
    with pytest.raises(ValueError, match="ticket"):
        plan.lire(ecrire(tmp_path, {"essai": True, "videos": [video()]}))
    with pytest.raises(ValueError, match="essai"):
        plan.lire(ecrire(tmp_path, {"ticket": 6, "essai": "oui", "videos": [video()]}))


def test_depot_en_ligne_de_commande(tmp_path, capsys):
    p = ecrire(tmp_path, {"ticket": 6, "essai": True, "videos": [video()]})
    assert plan.main([str(p), "--depot", "2026-12-15"]) == 0
    assert capsys.readouterr().out.strip().endswith("Essais/ticket-6/2026-12-15")
