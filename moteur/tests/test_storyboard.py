import re
from pathlib import Path

import pytest

import storyboard as sb
import timeline

MOTEUR = Path(__file__).resolve().parent.parent
EXEMPLE = MOTEUR / "exemples" / "cv-en-attente"


@pytest.fixture
def clip():
    return {"morceaux": [{"debut": 0, "fin": 9, "canal": "mix", "sous_titres": [
        [0.0, "Un dirigeant avait {O}30 CV{B} en attente."], [3.0, "Pendant ce temps, le planning tourne,"],
        [6.0, "et trois jours plus tard, le planning tourne encore."]]}], "_dossier": EXEMPLE}


def base():
    return {"chapitres": [
        {"titre": "*30 CV*|en attente.", "blocs": [{"bloc": "pastille", "texte": "30 CV", "quand": "30 CV en attente"}]},
        {"debut": "pendant ce temps", "titre": "Le *planning*", "blocs": [{"bloc": "cartes", "items": [{"texte": "Le planning tourne", "quand": "le planning tourne"}]}]}]}


def test_repere():
    assert sb.analyser_repere("le planning#1@+0.3") == ("le planning", 1, 0.3)
    assert sb.analyser_repere("30 CV") == ("30 CV", 0, 0.0)


def test_trouver_rang(clip):
    j = sb.jetons_guide(clip)
    assert sb.trouver("le planning tourne", j, 0) < sb.trouver("le planning tourne", j, 1)
    assert sb.trouver("le planning tourne", j, 2) is None
    assert sb.trouver("rien de tel", j) is None


def test_storyboard_valide(clip):
    r = sb.valider(base(), clip)
    assert r.ok and not r.avertissements, r.texte()


def test_phrase_introuvable_avec_suggestion(clip):
    s = base()
    s["chapitres"][1]["blocs"][0]["items"][0]["quand"] = "le planing tourne"
    r = sb.valider(s, clip)
    assert any("introuvable" in e and "le planing tourne" in e and "proches" in e for e in r.erreurs)


def test_bloc_inconnu(clip):
    s = base()
    s["chapitres"][1]["blocs"][0]["bloc"] = "cartez"
    assert any("bloc inconnu" in e and "cartes" in e for e in sb.valider(s, clip).erreurs)


def test_parametre_manquant_et_inconnu(clip):
    s = base()
    del s["chapitres"][1]["blocs"][0]["items"][0]["texte"]
    s["chapitres"][0]["blocs"][0]["couleur"] = "rouge"
    r = sb.valider(s, clip)
    assert any("paramètre manquant « texte »" in e for e in r.erreurs)
    assert any("paramètre inconnu « couleur »" in e for e in r.erreurs)


def test_chiffre_non_dit_avertit(clip):
    s = base()
    s["chapitres"][0]["blocs"][0]["texte"] = "+12 par jour"
    r = sb.valider(s, clip)
    assert r.ok and any("« 12 »" in a for a in r.avertissements)


def test_chiffre_dit_en_lettres_accepte(clip):
    s = base()
    s["chapitres"][0]["blocs"][0]["texte"] = "3 jours"
    assert not sb.valider(s, clip).avertissements


def test_nombre_affiche_non_dit(clip):
    s = base()
    s["chapitres"][0]["blocs"] = [{"bloc": "compteur", "valeur": 53, "legende": "pays"}]
    assert any("« 53 »" in a for a in sb.valider(s, clip).avertissements)


def test_premier_chapitre_commence_a_zero(clip):
    s = base()
    s["chapitres"][0]["debut"] = "pendant ce temps"
    assert any("premier chapitre" in e for e in sb.valider(s, clip).erreurs)


def test_ordre_des_chapitres(clip):
    s = base()
    s["chapitres"].append({"debut": "30 CV en attente", "titre": "x"})
    assert any("avant ou avec" in e for e in sb.valider(s, clip).erreurs)


def test_repere_hors_chapitre_avertit(clip):
    s = base()
    s["chapitres"][1]["blocs"][0]["items"][0]["quand"] = "30 CV en attente"
    assert any("hors du chapitre" in a for a in sb.valider(s, clip).avertissements)


def test_rythme(clip):
    j = sb.jetons_guide(clip)
    temps = [i * 2.0 for i in range(len(j))]  # 2 s par mot : les chapitres sont longs
    assert any("sans rien de nouveau" in a for a in sb.valider(base(), clip, temps).avertissements)


def test_capture_validations(clip):
    s = base()
    s["chapitres"][0]["blocs"] = [{"bloc": "capture", "fichier": "nexiste-pas.mp4", "debut": 5, "fin": 2, "zoom": {"x": .8, "y": 0, "largeur": .5}}]
    r = sb.valider(s, clip)
    assert any("fichier introuvable" in e for e in r.erreurs)
    assert any("« fin » doit être après" in e for e in r.erreurs)
    assert any("fractions" in e for e in r.erreurs)


def test_js_exige_code_ou_fichier(clip):
    s = base()
    s["chapitres"][0]["blocs"] = [{"bloc": "js"}]
    assert any("« code » ou « fichier »" in e for e in sb.valider(s, clip).erreurs)


def test_lire_erreurs(tmp_path):
    (tmp_path / "a.json").write_text("{pas du json", encoding="utf-8")
    with pytest.raises(ValueError, match="illisible"):
        sb.lire(tmp_path / "a.json")
    (tmp_path / "b.json").write_text('{"chapitres": []}', encoding="utf-8")
    with pytest.raises(ValueError, match="chapitres"):
        sb.lire(tmp_path / "b.json")
    with pytest.raises(ValueError, match="introuvable"):
        sb.lire(tmp_path / "c.json")


def test_compiler_action_et_ids(clip):
    s = base()
    s["action"] = {"question": "Combien ?", "avant": "Dites-le en", "mot": "commentaire", "apres": "."}
    c = sb.compiler(s, clip)
    assert "Combien ?" in c["action_html"] and "<em>commentaire</em>." in c["action_html"]
    assert c["chapitres"][1]["blocs"][0]["_id"] == "c1b0"
    assert "_id" not in s["chapitres"][1]["blocs"][0]  # l'original n'est pas modifié


def test_exemple_cv_est_valide():
    clip = timeline.lire_guide(EXEMPLE)
    r = sb.valider(sb.lire(clip["_storyboard"]), clip)
    assert r.ok, r.texte()


def test_les_blocs_du_schema_existent_dans_blocs_js():
    js = (MOTEUR / "scenes" / "blocs.js").read_text(encoding="utf-8")
    definis = set(re.findall(r"^BLOCS\.(\w+)\s*=", js, re.M))
    assert definis == set(sb.BLOCS)


def test_les_icones_du_schema_existent_dans_blocs_js():
    js = (MOTEUR / "scenes" / "blocs.js").read_text(encoding="utf-8")
    bloc = js[js.index("const ICO = {"):js.index("const icone =")]
    assert set(re.findall(r"^  (\w+):", bloc, re.M)) == set(sb.ICONES)


@pytest.fixture
def clip_plein():
    return {"morceaux": [
        {"debut": 0, "fin": 3, "canal": "mix", "sous_titres": [[0.0, "Un chat noir dort ici."]]},
        {"debut": 5, "fin": 8, "canal": "mix", "plein": True, "sous_titres": [[5.0, "Elle était responsable de secteur."]]},
        {"debut": 9, "fin": 12, "canal": "mix", "sous_titres": [[9.0, "Ce que je voyais le soir."]]}], "_dossier": EXEMPLE}


def test_bloc_pendant_un_moment_plein_avertit(clip_plein):
    s = {"chapitres": [{"titre": "A", "blocs": [{"bloc": "pastille", "texte": "x", "quand": "responsable de secteur"}]}]}
    r = sb.valider(s, clip_plein)
    assert r.ok and any("moment plein écran" in a and "invisible" in a for a in r.avertissements)


def test_chapitre_qui_commence_en_plein_avertit(clip_plein):
    s = {"chapitres": [{"titre": "A"}, {"debut": "elle était responsable", "titre": "B"}]}
    r = sb.valider(s, clip_plein)
    assert any("décaler le chapitre" in a for a in r.avertissements)


def test_chapitre_apres_le_moment_plein_ne_previent_pas(clip_plein):
    s = {"chapitres": [{"titre": "A"}, {"debut": "ce que je voyais", "titre": "B", "blocs": [{"bloc": "pastille", "texte": "x", "quand": "le soir"}]}]}
    assert not sb.valider(s, clip_plein).avertissements


def test_repere_de_fin_permis_en_plein(clip_plein):
    s = {"chapitres": [{"titre": "A", "trou": {"jusqua": "responsable de secteur"}}]}
    assert not any("moment plein" in a for a in sb.valider(s, clip_plein).avertissements)


def test_rythme_ne_compte_pas_les_moments_plein(clip_plein):
    j = sb.jetons_guide(clip_plein)
    temps = [float(i) for i in range(len(j))]
    s = {"chapitres": [{"titre": "A"}, {"debut": "ce que je voyais", "titre": "B"}]}
    # le chapitre A dure de 0 à 8 s dont 6 en plein écran : rien d'anormal sur ce qui est visible
    assert not any("sans rien de nouveau" in a for a in sb.valider(s, clip_plein, temps, pleins=[(1.0, 7.0)]).avertissements)
    assert any("sans rien de nouveau" in a for a in sb.valider(s, clip_plein, temps).avertissements)


# ---- page de calendrier pendant le hook (demande de Martin du 04/12/2026, calendrier de l'avent) ----

def test_calendrier_hook_valide_sans_avertir_du_chiffre(clip):
    s = base()
    s["calendrier_hook"] = {"numero": "5", "mois": "décembre", "jour_semaine": "samedi", "precedent": "4", "precedent_semaine": "vendredi"}
    r = sb.valider(s, clip)
    assert r.ok and not r.avertissements, r.texte()


def test_calendrier_hook_parametres(clip):
    s = base()
    s["calendrier_hook"] = {"mois": "décembre", "couleur": "rouge"}
    r = sb.valider(s, clip)
    assert any("paramètre manquant « numero »" in e for e in r.erreurs)
    assert any("paramètre inconnu « couleur »" in e for e in r.erreurs)


def test_calendrier_hook_est_monte_par_le_runner():
    js = (MOTEUR / "scenes" / "runner.js").read_text(encoding="utf-8")
    html = (MOTEUR / "scenes" / "moteur.html").read_text(encoding="utf-8")
    assert "sb.calendrier_hook" in js and "#calhook" in html
