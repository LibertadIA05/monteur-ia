"""Transcription d'un son (mp3 ou wav), un segment par mot, au format de l'API Mistral :
{"model", "text", "language", "segments": [{"type", "text", "start", "end", "speaker_id"}, ...]}.

- MISTRAL_API_KEY posée (le PC de Martin) : Mistral, Voxtral.
- Sans clé (le serveur GitHub, décision de Martin du 16/12/2026) : Whisper sur la machine (faster-whisper, CPU, int8),
  modèle WHISPER_MODELE (large-v3-turbo par défaut). Rien ne sort de la machine.
Le vocabulaire (noms propres, termes métier) aide la reconnaissance dans les deux cas."""
import os
import subprocess

import httpx
import numpy as np

MODELE_WHISPER = os.environ.get("WHISPER_MODELE", "large-v3-turbo")


class ErreurVoix(Exception):
    pass


def par_mistral(audio, vocab, cle, mots=True):
    champs = [("model", "voxtral-mini-latest"), ("language", "fr")] + [("context_bias", m) for m in vocab]
    if mots:
        champs.append(("timestamp_granularities", "word"))
    with open(audio, "rb") as f:
        rep = httpx.post("https://api.mistral.ai/v1/audio/transcriptions", headers={"Authorization": f"Bearer {cle}"},
                         files=[(k, (None, v)) for k, v in champs] + [("file", (os.path.basename(str(audio)), f, "audio/mpeg"))], timeout=600)
    if rep.status_code != 200:
        raise ErreurVoix(f"HTTP {rep.status_code} {rep.text[:300]}")
    return rep.json()


def _whisper(nom):
    from faster_whisper import WhisperModel
    return WhisperModel(nom, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 2)


def lire_son(audio):
    """Le son en mono 16 kHz, nombres à virgule, lu par ffmpeg (pas par PyAV, dont les versions changent)."""
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                          capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)


def par_whisper(audio, vocab, modele=None, fabrique=None, lire=lire_son):
    nom = modele or MODELE_WHISPER
    m = (fabrique or _whisper)(nom)
    invite = ("Vocabulaire : " + ", ".join(vocab) + ".") if vocab else None
    segments, _ = m.transcribe(lire(audio), language="fr", word_timestamps=True, beam_size=5, condition_on_previous_text=False,
                               initial_prompt=invite, vad_filter=False)
    mots = [{"type": "transcription_segment", "text": w.word, "start": round(w.start, 2), "end": round(w.end, 2), "speaker_id": None}
            for s in segments for w in (s.words or []) if w.word.strip()]
    return {"model": f"whisper-{nom}", "text": "".join(x["text"] for x in mots).strip(), "language": "fr", "segments": mots}


def transcrire(audio, vocab=(), mots=True):
    """Mistral si MISTRAL_API_KEY est posée, sinon Whisper sur la machine."""
    cle = (os.environ.get("MISTRAL_API_KEY") or "").strip()
    if cle:
        return par_mistral(audio, list(vocab), cle, mots=mots)
    return par_whisper(audio, list(vocab))
