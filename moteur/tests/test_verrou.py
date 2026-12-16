"""File d'attente entre processus (08/12/2026) : au plus N travaux lourds à la fois (encodage 4K, plaque, rendu Remotion),
quand plusieurs montages tournent en parallèle."""
import os
import time

import verrou


def test_places_limitees(tmp_path):
    with verrou.file_attente("essai", places=2, dossier=tmp_path):
        with verrou.file_attente("essai", places=2, dossier=tmp_path):
            assert verrou.prendre("essai", places=2, dossier=tmp_path, bloquer=False) is None  # plus de place
    # tout est rendu à la sortie
    assert not list(tmp_path.glob("essai-*.lock"))
    f = verrou.prendre("essai", places=2, dossier=tmp_path, bloquer=False)
    assert f is not None and f.exists()
    f.unlink()


def test_la_place_est_rendue_meme_en_cas_d_erreur(tmp_path):
    try:
        with verrou.file_attente("essai", places=1, dossier=tmp_path):
            raise RuntimeError("boum")
    except RuntimeError:
        pass
    assert verrou.prendre("essai", places=1, dossier=tmp_path, bloquer=False) is not None


def test_verrou_perime_repris(tmp_path):
    vieux = tmp_path / "essai-0.lock"
    vieux.write_text("999999", encoding="utf-8")
    t = time.time() - 3 * 3600
    os.utime(vieux, (t, t))
    assert verrou.prendre("essai", places=1, dossier=tmp_path, bloquer=False, perime=3600) is not None
