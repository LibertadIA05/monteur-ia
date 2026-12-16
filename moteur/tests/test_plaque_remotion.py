"""Pont moteur -> Remotion (08/12/2026) : la plaque (visage posé, coupes, voix et suspense) et la chronologie lue par Remotion.
Le moteur garde l'image et le son ; Remotion dessine le haut, les sous-titres, la barre, les chapitres et le plan de fin."""
import json
import shutil
import subprocess

import pytest

import plaque_remotion as pr
import timeline


def clip_de_test():
    return {"nom": "essai", "largeur": 1920, "hauteur": 1080, "zones": {"haut": 960},
            "visage": {"z": 2.0, "yf": 1440}, "plein": {"z": 3.6, "yf": 900},
            "morceaux": [
                {"debut": 1.0, "fin": 3.0, "canal": "mix", "cx": 960, "cy": 540, "vitesse": 1.25, "sous_titres": [[1.0, "Un {O}chat{B} dort."]]},
                {"debut": 4.0, "fin": 5.0, "canal": "mix", "cx": 960, "cy": 540, "plein": True, "sous_titres": [[4.0, "Déjà, là ?"]]},
                {"debut": 6.0, "fin": 8.0, "canal": "mix", "cx": 960, "cy": 540, "sous_titres": [[6.0, "Il dort encore."]]},
                {"debut": 10.0, "fin": 12.0, "canal": "mix", "cx": 960, "cy": 540, "plein_ecran": True, "sous_titres": [[10.0, "Fin."]]}]}


def mots(m):
    return [{"text": "x", "start": m["debut"], "end": m["debut"] + .2}]


def tl_de_test():
    return timeline.construire(clip_de_test(), lambda m: [(m["debut"], m["fin"])], mots)


def test_images_et_morceaux_en_images():
    d = pr.donnees_remotion(clip_de_test(), tl_de_test())
    assert d["fps"] == 30 and d["largeur"] == 1080 and d["hauteur"] == 1920 and d["haut"] == 960
    # 2 s à x1,25 = 48 images, puis 30, 60, 60
    assert [m["n"] for m in d["morceaux"]] == [48, 30, 60, 60]
    assert d["images"] == 198
    assert [(m["debut"], m["fin"]) for m in d["morceaux"]] == [(0, 48), (48, 78), (78, 138), (138, 198)]
    assert [m["mode"] for m in d["morceaux"]] == ["partage", "plein", "partage", "fin"]


def test_moments_plein_et_plan_de_fin_en_images():
    d = pr.donnees_remotion(clip_de_test(), tl_de_test())
    assert d["pleins"] == [[48, 78]]  # le moment plein, pas le plan de fin
    assert d["fin"] == 138


def test_mots_a_plat_avec_norm_cle_et_plein():
    d = pr.donnees_remotion(clip_de_test(), tl_de_test())
    assert [m["mot"] for m in d["mots"]] == ["Un", "chat", "dort.", "Déjà,", "là ?", "Il", "dort", "encore.", "Fin."]
    assert [m["norm"] for m in d["mots"]][:5] == ["un", "chat", "dort", "deja", "la"]
    assert [m["cle"] for m in d["mots"]][:3] == [False, True, False]
    assert [m["plein"] for m in d["mots"]] == [False, False, False, True, True, False, False, False, False]
    ts = [m["t"] for m in d["mots"]]
    assert ts == sorted(ts)
    assert d["mots"][3]["t"] == pytest.approx(48 / 30, abs=.04)


def test_groupes_indexent_les_mots():
    d = pr.donnees_remotion(clip_de_test(), tl_de_test())
    plat = [i for g in d["groupes"] for i in g["mots"]]
    assert plat == list(range(len(d["mots"])))  # chaque mot dans un seul groupe, dans l'ordre
    for g in d["groupes"]:
        assert g["fin"] >= g["debut"]
        assert g["plein"] == d["mots"][g["mots"][0]]["plein"]


def test_les_reperes_du_storyboard_et_les_mots_concordent():
    """Les mots exportés sont ceux que cherche storyboard.trouver (même découpage que jetons_guide)."""
    import storyboard
    clip = clip_de_test()
    d = pr.donnees_remotion(clip, tl_de_test())
    assert [j["norm"] for j in storyboard.jetons_guide(clip)] == [m["norm"] for m in d["mots"]]


@pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg absent")
def test_fabriquer_plaque_et_son(tmp_path):
    """Bout à bout sur une fausse prise : la plaque a exactement le nombre d'images de la chronologie, en 1080 x 1920."""
    prise = tmp_path / "prise.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=1920x1080:rate=30:duration=13",
                    "-f", "lavfi", "-i", "sine=frequency=300:sample_rate=48000:duration=13",
                    "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", str(prise)], check=True)
    g = clip_de_test()
    g["source"] = "prise.mp4"
    (tmp_path / "guide.json").write_text(json.dumps(g), encoding="utf-8")
    clip = timeline.lire_guide(tmp_path)
    tl = timeline.construire(clip, lambda m: [(m["debut"], m["fin"])], mots)
    sortie = tmp_path / "public" / "essai"
    pr.fabriquer(clip, tl, sortie)
    sonde = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height,nb_read_frames,r_frame_rate", "-of", "json", str(sortie / "plaque.mp4")],
                           capture_output=True, text=True, check=True).stdout
    s = json.loads(sonde)["streams"][0]
    assert (s["width"], s["height"], s["r_frame_rate"]) == (1080, 1920, "30/1")
    assert int(s["nb_read_frames"]) == 198
    duree = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(sortie / "son.wav")],
                                 capture_output=True, text=True, check=True).stdout)
    assert duree == pytest.approx(198 / 30, abs=.05)
    d = json.loads((sortie / "timeline.json").read_text(encoding="utf-8"))
    assert d["images"] == 198


def test_point_d_entree_par_video(tmp_path):
    """Chaque vidéo a son point d'entrée Remotion (src/entrees/<id>.ts) : une scène en chantier ne bloque pas les autres."""
    (tmp_path / "src" / "videos").mkdir(parents=True)
    (tmp_path / "src" / "videos" / "essai.tsx").write_text("export const video = {};", encoding="utf-8")
    rel = pr.entree(tmp_path, "essai")
    assert rel == "src/entrees/essai.ts"
    texte = (tmp_path / rel).read_text(encoding="utf-8")
    assert "from '../videos/essai.tsx'" in texte and "registerRoot(racine([video]))" in texte


def test_point_d_entree_sans_scene_refuse(tmp_path):
    with pytest.raises(SystemExit):
        pr.entree(tmp_path, "absente")


def test_morceau_sans_coupe_garde_ses_blancs(monkeypatch):
    """Plan de fin tenu (08/12/2026) : un morceau « sans_coupe » garde ses silences (Martin écoute, l'action s'affiche) ;
    les autres passent par la coupe des pauses du moteur."""
    import monter
    appels = []
    monkeypatch.setattr(monter, "couper_pauses", lambda clip, m: appels.append(m) or [(m["debut"], m["debut"] + 0.5)])
    decouper = pr.decoupeur({})
    assert decouper({"debut": 10.0, "fin": 14.0, "sans_coupe": True}) == [(10.0, 14.0)]
    assert not appels
    assert decouper({"debut": 1.0, "fin": 3.0}) == [(1.0, 1.5)]
    assert len(appels) == 1


def test_bande_noire_sous_la_couture_signalee():
    """08/12/2026 (toujours-oui) : un repère cy trop haut en partage laisse une bande noire entre la couture et l'image."""
    c = clip_de_test()
    c["largeur"], c["hauteur"], c["visage"] = 2000, 2160, {"z": 2000 / 1080, "yf": 1190}
    c["morceaux"][0]["cy"] = 200
    c["morceaux"][2]["cy"] = 300
    alertes = pr.bandes_noires(c)
    assert len(alertes) == 1 and "30 px" in alertes[0]
