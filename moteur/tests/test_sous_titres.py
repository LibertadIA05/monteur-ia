import sous_titres as st


def test_norm_enleve_accents_et_ponctuation():
    assert st.norm("L'Été,") == "lete"
    assert st.norm("n'attend") == "nattend"


def test_jetons_balises_et_ponctuation():
    js = st.jetons("Le {O}planning{B}, tourne ?")
    assert [j["mot"] for j in js] == ["Le", "planning,", "tourne ?"]
    assert [j["cle"] for j in js] == [False, True, False]


def test_grouper_trois_mots_au_plus_et_coupe_a_la_ponctuation():
    js = st.jetons("un deux trois quatre cinq. six")
    groupes = st.grouper(js)
    assert all(len(g) <= 3 for g in groupes)
    assert [j["mot"] for j in groupes[-1]] == ["six"]
    assert any(g[-1]["mot"] == "cinq." for g in groupes)


def test_grouper_coupe_a_chaque_repere():
    js = st.chronometrer({"debut": 0, "fin": 5}, [[0.0, "a b"], [2.0, "c d"]], [])
    assert len(st.grouper(js)) == 2


def test_chronometrer_aligne_sur_la_transcription():
    source = [{"text": "Un", "start": 1.0, "end": 1.2}, {"text": "chat", "start": 1.5, "end": 1.9}, {"text": "dort", "start": 2.4, "end": 2.8}]
    js = st.chronometrer({"debut": 1.0, "fin": 3.0}, [[1.0, "Un chat noir dort"]], source)
    t = {j["mot"]: j["t"] for j in js}
    assert t["Un"] == 1.0 and t["chat"] == 1.5 and t["dort"] == 2.4
    assert 1.5 <= t["noir"] <= 2.4  # mot non transcrit : interpolé entre ses voisins


def test_temps_croissants():
    js = st.chronometrer({"debut": 0, "fin": 9}, [[0.0, "a b c d"]], [{"text": "d", "start": 1.0, "end": 1.1}])
    ts = [j["t"] for j in js]
    assert ts == sorted(ts)
