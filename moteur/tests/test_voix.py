"""Transcription sans clé Mistral : Whisper sur la machine, au même format que l'API Mistral (16/12/2026)."""
import os
from pathlib import Path
from types import SimpleNamespace as N

import pytest

import voix

ESSAI = Path(__file__).resolve().parent / "donnees" / "voix-essai.wav"


class FauxWhisper:
    def __init__(self, nom):
        self.nom, self.appels = nom, []

    def transcribe(self, chemin, **options):
        self.appels.append((chemin, options))
        mots = [N(word=" Trente", start=0.31, end=0.62), N(word=" CV", start=0.62, end=0.9), N(word=" ", start=0.9, end=0.9),
                N(word=" en", start=0.95, end=1.0)]
        return iter([N(words=mots[:2]), N(words=mots[2:]), N(words=None)]), N(language="fr")


def test_whisper_rend_un_mot_par_segment_au_format_mistral():
    modeles = []
    d = voix.par_whisper("son.mp3", ["CV", "SAAD"], modele="petit", fabrique=lambda nom: modeles.append(FauxWhisper(nom)) or modeles[-1],
                          lire=lambda a: a)
    assert [s["text"] for s in d["segments"]] == [" Trente", " CV", " en"]
    assert d["segments"][0] == {"type": "transcription_segment", "text": " Trente", "start": 0.31, "end": 0.62, "speaker_id": None}
    assert d["text"] == "Trente CV en" and d["language"] == "fr" and d["model"] == "whisper-petit"
    chemin, options = modeles[0].appels[0]
    assert chemin == "son.mp3" and options["language"] == "fr" and options["word_timestamps"] is True
    assert "CV, SAAD" in options["initial_prompt"]


def test_whisper_sans_vocabulaire_n_invente_pas_d_invite():
    m = FauxWhisper("x")
    voix.par_whisper("son.mp3", [], fabrique=lambda nom: m, lire=lambda a: a)
    assert m.appels[0][1]["initial_prompt"] is None


def test_sans_cle_mistral_c_est_whisper(monkeypatch):
    monkeypatch.delenv("MISTRAL_API_KEY", raising=False)
    monkeypatch.setattr(voix, "par_whisper", lambda audio, vocab: {"par": "whisper", "vocab": vocab})
    monkeypatch.setattr(voix, "par_mistral", lambda *a, **k: pytest.fail("Mistral appelé sans clé"))
    assert voix.transcrire("son.mp3", ["CV"]) == {"par": "whisper", "vocab": ["CV"]}


def test_avec_cle_mistral_c_est_mistral(monkeypatch):
    monkeypatch.setenv("MISTRAL_API_KEY", " cle ")
    monkeypatch.setattr(voix, "par_mistral", lambda audio, vocab, cle, mots=True: {"par": "mistral", "cle": cle, "mots": mots})
    monkeypatch.setattr(voix, "par_whisper", lambda *a, **k: pytest.fail("Whisper appelé avec une clé"))
    assert voix.transcrire("son.mp3", mots=False) == {"par": "mistral", "cle": "cle", "mots": False}


def test_mistral_en_erreur_s_arrete_avec_le_code(monkeypatch, tmp_path):
    son = tmp_path / "son.mp3"
    son.write_bytes(b"x")
    monkeypatch.setattr(voix.httpx, "post", lambda *a, **k: N(status_code=401, text="Unauthorized"))
    with pytest.raises(voix.ErreurVoix, match="HTTP 401"):
        voix.par_mistral(son, [], "cle")


@pytest.mark.skipif(not os.environ.get("ESSAI_WHISPER"), reason="modèle Whisper réel : ESSAI_WHISPER=1 (sur GitHub, dans verifier)")
def test_whisper_reel_sur_une_voix_de_synthese():
    d = voix.par_whisper(ESSAI, ["CV"])
    texte = d["text"].lower()
    for mot in ("attente", "personne", "agence", "domicile"):
        assert mot in texte, texte
    debuts = [s["start"] for s in d["segments"]]
    assert debuts == sorted(debuts) and 5 < d["segments"][-1]["end"] < 8.5


def test_lire_son_rend_16000_echantillons_par_seconde():
    son = voix.lire_son(ESSAI)
    assert son.dtype.name == "float32" and 7.5 < len(son) / 16000 < 8
