"""Le kDrive de Martin par l'API d'Infomaniak (jeton de portée « drive ») : prises en entrée, vidéos montées en sortie.

Variables : KDRIVE_TOKEN (jeton), KDRIVE_ID (numéro du drive, celui de l'adresse web), KDRIVE_RACINE (chemin du dossier
LibertadIA dans le drive, par ex. « Common documents/LibertadIA »). Les chemins donnés aux commandes partent de cette racine.

  python outils/kdrive.py racine                       les dossiers à la racine du drive (pour régler KDRIVE_RACINE)
  python outils/kdrive.py lister <dossier> [--fichiers] le contenu, le plus récent d'abord
  python outils/kdrive.py telecharger <fichier> <dossier local>
  python outils/kdrive.py telecharger-dossier <dossier> <dossier local>
  python outils/kdrive.py deposer <fichier local> <dossier>               un fichier existant devient une version
  python outils/kdrive.py deposer-dossier <dossier local> <dossier parent> (le dossier local y est recréé)

Rien n'est jamais supprimé ni écrasé : un dépôt sur un nom existant crée une nouvelle version (historique du kDrive).
Docs : developer.infomaniak.com (kDrive v2/v3), lues le 16/12/2026."""
import json
import os
import sys
import time
import unicodedata
from pathlib import Path

import httpx

API = "https://api.infomaniak.com"


class ErreurKdrive(Exception):
    pass


def nfc(s):
    return unicodedata.normalize("NFC", s)


class Kdrive:
    MORCEAU = 50_000_000          # taille d'un morceau (1 Mo à 1 Go permis)
    SEUIL_MORCEAUX = 90_000_000   # au-delà, dépôt par morceaux (conseillé dès 100 Mo)

    def __init__(self, jeton, drive_id, racine="", transport=None):
        self.drive = int(drive_id)
        self.racine = [nfc(p) for p in racine.strip("/").split("/") if p]
        self.http = httpx.Client(base_url=API, headers={"Authorization": f"Bearer {jeton}"}, timeout=httpx.Timeout(60, read=600),
                                 follow_redirects=True, transport=transport)
        self._ids = {}

    # ---- appels -----------------------------------------------------------------------------------------------------
    def _appel(self, methode, url, **kw):
        for essai in range(6):
            r = self.http.request(methode, url, **kw)
            if r.status_code in (408, 429, 500, 502, 503, 504, 509) and essai < 5:
                time.sleep(min(2 ** essai, 30))
                continue
            try:
                corps = r.json()
            except ValueError:
                corps = None
            if r.status_code >= 400 or (corps and corps.get("result") == "error"):
                err = (corps or {}).get("error") or {}
                raise ErreurKdrive(f"{methode} {url} : {r.status_code} {err.get('code', '')} {err.get('description', r.text[:200])}")
            return corps
        raise ErreurKdrive(f"{methode} {url} : trop d'échecs")

    def enfants(self, dossier_id):
        """Tout le contenu d'un dossier (pagination par curseur)."""
        tous, curseur = [], None
        while True:
            params = {"limit": 1000, **({"cursor": curseur} if curseur else {})}
            r = self._appel("GET", f"/3/drive/{self.drive}/files/{dossier_id}/files", params=params)
            tous += r["data"]
            if not r.get("has_more"):
                return tous
            curseur = r["cursor"]

    # ---- chemins ----------------------------------------------------------------------------------------------------
    def chemin_id(self, chemin, creer=False):
        parties = self.racine + [nfc(p) for p in chemin.strip("/").split("/") if p]
        courant, vu = 1, []
        for nom in parties:
            vu.append(nom)
            cle = "/".join(vu)
            if cle not in self._ids:
                trouve = [e for e in self.enfants(courant) if nfc(e["name"]) == nom]
                if trouve:
                    self._ids[cle] = trouve[0]["id"]
                elif creer:
                    self._ids[cle] = self._appel("POST", f"/3/drive/{self.drive}/files/{courant}/directory", params={"name": nom})["data"]["id"]
                else:
                    raise ErreurKdrive(f"introuvable sur le kDrive : {cle}")
            courant = self._ids[cle]
        return courant

    def lister(self, chemin, fichiers=False):
        elements = self.enfants(self.chemin_id(chemin))
        if fichiers:
            elements = [e for e in elements if e.get("type") == "file"]
        return sorted(elements, key=lambda e: e.get("last_modified_at") or 0, reverse=True)

    # ---- téléchargement ---------------------------------------------------------------------------------------------
    def _telecharger_id(self, fid, cible):
        cible.parent.mkdir(parents=True, exist_ok=True)
        partiel = cible.with_name(cible.name + ".partiel")
        with self.http.stream("GET", f"/2/drive/{self.drive}/files/{fid}/download") as r:
            if r.status_code >= 400:
                raise ErreurKdrive(f"téléchargement {cible.name} : {r.status_code}")
            with open(partiel, "wb") as f:
                for bloc in r.iter_bytes(1 << 20):
                    f.write(bloc)
        partiel.replace(cible)
        return cible

    def telecharger(self, chemin, dossier_local):
        parent, _, nom = chemin.strip("/").rpartition("/")
        e = [x for x in self.enfants(self.chemin_id(parent)) if nfc(x["name"]) == nfc(nom)]
        if not e:
            raise ErreurKdrive(f"introuvable sur le kDrive : {chemin}")
        return self._telecharger_id(e[0]["id"], Path(dossier_local) / nom)

    def telecharger_dossier(self, chemin, dossier_local):
        n = 0
        for e in self.enfants(self.chemin_id(chemin)):
            if e["type"] == "dir":
                n += self.telecharger_dossier(f"{chemin}/{e['name']}", Path(dossier_local) / e["name"])
            else:
                self._telecharger_id(e["id"], Path(dossier_local) / e["name"])
                n += 1
        return n

    # ---- dépôt ------------------------------------------------------------------------------------------------------
    def deposer(self, fichier, chemin_dossier):
        fichier = Path(fichier)
        did, taille = self.chemin_id(chemin_dossier, creer=True), fichier.stat().st_size
        if taille <= self.SEUIL_MORCEAUX:
            params = {"directory_id": did, "file_name": nfc(fichier.name), "total_size": taille, "conflict": "version"}
            return self._appel("POST", f"/3/drive/{self.drive}/upload", params=params, content=fichier.read_bytes(),
                               headers={"Content-Type": "application/octet-stream", "Content-Length": str(taille)})["data"]
        n = -(-taille // self.MORCEAU)
        s = self._appel("POST", f"/3/drive/{self.drive}/upload/session/start",
                        json={"file_name": nfc(fichier.name), "directory_id": did, "total_size": taille, "total_chunks": n, "conflict": "version"})["data"]
        base = (s.get("upload_url") or API).rstrip("/")
        with open(fichier, "rb") as f:
            for k in range(1, n + 1):
                bloc = f.read(self.MORCEAU)
                self._appel("POST", f"{base}/3/drive/{self.drive}/upload/session/{s['token']}/chunk",
                            params={"chunk_number": k, "chunk_size": len(bloc)}, content=bloc,
                            headers={"Content-Type": "application/octet-stream", "Content-Length": str(len(bloc))})
        return self._appel("POST", f"/3/drive/{self.drive}/upload/session/{s['token']}/finish", json={})["data"]["file"]

    def deposer_dossier(self, dossier_local, chemin_parent):
        dossier_local, n = Path(dossier_local), 0
        for f in sorted(dossier_local.rglob("*")):
            if f.is_file() and ".partiel" not in f.name:
                rel = f.parent.relative_to(dossier_local.parent).as_posix()
                self.deposer(f, f"{chemin_parent.rstrip('/')}/{rel}")
                n += 1
        return n


def depuis_env():
    manque = [v for v in ("KDRIVE_TOKEN", "KDRIVE_ID") if not os.environ.get(v)]
    if manque:
        sys.exit(f"variables absentes : {', '.join(manque)}")
    return Kdrive(os.environ["KDRIVE_TOKEN"], os.environ["KDRIVE_ID"], os.environ.get("KDRIVE_RACINE", ""))


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return
    k, cmd, a = depuis_env(), argv[0], argv[1:]
    if cmd == "racine":
        for e in k.enfants(k.chemin_id("")):
            print(f"{e['type']:4} {e['name']}")
    elif cmd == "lister":
        for e in k.lister(a[0], fichiers="--fichiers" in a):
            quand = time.strftime("%Y-%m-%d %H:%M", time.localtime(e["last_modified_at"])) if e.get("last_modified_at") else ""
            print(f"{e['type']:4} {quand:16} {e.get('size') or 0:>12} {e['name']}")
    elif cmd == "telecharger":
        print(k.telecharger(a[0], a[1]))
    elif cmd == "telecharger-dossier":
        print(k.telecharger_dossier(a[0], a[1]), "fichiers")
    elif cmd == "deposer":
        print(json.dumps(k.deposer(a[0], a[1]), ensure_ascii=False))
    elif cmd == "deposer-dossier":
        print(k.deposer_dossier(a[0], a[1]), "fichiers déposés")
    else:
        sys.exit(f"commande inconnue : {cmd}")


if __name__ == "__main__":
    main(sys.argv[1:])
