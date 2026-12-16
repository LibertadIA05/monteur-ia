"""File d'attente entre processus (08/12/2026) : au plus N travaux lourds à la fois (encodage 4K, plaque, rendu Remotion) quand
plusieurs montages tournent en parallèle. Une place = un fichier <Temp>/monteur-verrous/<nom>-<k>.lock créé en exclusif ;
une place vieille de plus de `perime` secondes (processus mort) est reprise."""
import os
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path


def _dossier(dossier=None):
    d = Path(dossier) if dossier else Path(tempfile.gettempdir()) / "monteur-verrous"
    d.mkdir(parents=True, exist_ok=True)
    return d


def prendre(nom, places=3, dossier=None, bloquer=True, perime=2700, pas=3.0):
    """Prend une place libre et rend son fichier ; sans place libre : attend (bloquer) ou rend None."""
    d = _dossier(dossier)
    annonce = False
    while True:
        for k in range(places):
            f = d / f"{nom}-{k}.lock"
            fd = None
            for _ in range(2):  # 2e essai : après avoir repris une place périmée
                try:
                    fd = os.open(f, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
                    break
                except FileExistsError:
                    try:
                        if time.time() - f.stat().st_mtime > perime:
                            f.unlink(missing_ok=True)  # place abandonnée par un processus mort
                            continue
                    except FileNotFoundError:
                        continue
                    break
            if fd is None:
                continue
            os.write(fd, str(os.getpid()).encode())
            os.close(fd)
            return f
        if not bloquer:
            return None
        if not annonce:
            print(f"file d'attente « {nom} » : {places} travaux en cours, j'attends ma place…", flush=True)
            annonce = True
        time.sleep(pas)


@contextmanager
def file_attente(nom, places=3, dossier=None):
    f = prendre(nom, places, dossier)
    try:
        yield
    finally:
        f.unlink(missing_ok=True)
