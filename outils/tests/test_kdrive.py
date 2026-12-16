"""kdrive.py contre un faux kDrive (httpx.MockTransport) : chemins, pagination, téléchargement, dépôt simple et par morceaux."""
import json
import sys
import unicodedata
from pathlib import Path

import httpx
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import kdrive  # noqa: E402

DRIVE = 42


class FauxDrive:
    """Un arbre de dossiers en mémoire, avec les routes que kdrive.py appelle."""

    def __init__(self, page=2):
        self.page = page
        self.noeuds = {1: {"id": 1, "name": "", "type": "dir", "parent": None}}
        self.contenus = {}
        self.appels = []
        self.morceaux = {}
        self.prochain = 100

    def ajouter(self, parent, nom, type_="dir", contenu=b"", modifie=0):
        i = self.prochain
        self.prochain += 1
        self.noeuds[i] = {"id": i, "name": nom, "type": type_, "parent": parent, "size": len(contenu), "last_modified_at": modifie}
        if type_ == "file":
            self.contenus[i] = contenu
        return i

    def enfants(self, parent):
        return [n for n in self.noeuds.values() if n["parent"] == parent]

    def __call__(self, req: httpx.Request):
        self.appels.append((req.method, req.url.path, dict(req.url.params)))
        assert req.headers["authorization"] == "Bearer jeton"
        p, q = req.url.path, req.url.params
        if req.method == "GET" and p.endswith("/files") and "/3/drive/42/files/" in p:
            parent = int(p.split("/")[-2])
            tous = sorted(self.enfants(parent), key=lambda n: n["id"])
            debut = int(q.get("cursor") or 0)
            bloc = tous[debut:debut + self.page]
            suite = debut + self.page < len(tous)
            data = [{k: v for k, v in n.items() if k != "parent"} for n in bloc]
            return httpx.Response(200, json={"result": "success", "data": data, "has_more": suite, "cursor": str(debut + self.page) if suite else None})
        if req.method == "GET" and p.endswith("/download"):
            fid = int(p.split("/")[-2])
            if "redirige" not in q:
                return httpx.Response(302, headers={"location": f"https://api.infomaniak.com{p}?redirige=1"})
            return httpx.Response(200, content=self.contenus[fid])
        if req.method == "POST" and p.endswith("/directory"):
            parent = int(p.split("/")[-2])
            i = self.ajouter(parent, q["name"])
            return httpx.Response(200, json={"result": "success", "data": {"id": i, "name": q["name"]}})
        if req.method == "POST" and p == f"/3/drive/{DRIVE}/upload":
            assert int(req.headers["content-length"]) == int(q["total_size"])
            assert "transfer-encoding" not in req.headers
            i = self.ajouter(int(q["directory_id"]), q["file_name"], "file", req.content)
            return httpx.Response(200, json={"result": "success", "data": {"id": i, "name": q["file_name"], "size": len(req.content)}})
        if req.method == "POST" and p == f"/3/drive/{DRIVE}/upload/session/start":
            corps = json.loads(req.content)
            self.session = corps
            return httpx.Response(200, json={"result": "success", "data": {"token": "jt", "upload_url": "https://depot.infomaniak.com"}})
        if req.method == "POST" and p == f"/3/drive/{DRIVE}/upload/session/jt/chunk":
            assert req.url.host == "depot.infomaniak.com"
            assert int(q["chunk_size"]) == len(req.content)
            self.morceaux[int(q["chunk_number"])] = req.content
            return httpx.Response(200, json={"result": "success", "data": {"number": int(q["chunk_number"])}})
        if req.method == "POST" and p == f"/3/drive/{DRIVE}/upload/session/jt/finish":
            contenu = b"".join(self.morceaux[k] for k in sorted(self.morceaux))
            i = self.ajouter(self.session["directory_id"], self.session["file_name"], "file", contenu)
            return httpx.Response(200, json={"result": "success", "data": {"file": {"id": i, "size": len(contenu)}}})
        return httpx.Response(404, json={"result": "error", "error": {"code": "not_found", "description": p}})


@pytest.fixture
def faux():
    f = FauxDrive()
    lib = f.ajouter(1, "Common documents")
    racine = f.ajouter(lib, "LibertadIA")
    mkt = f.ajouter(racine, "03-MARKETING")
    sc = f.ajouter(mkt, "Scripts contenu")
    mon = f.ajouter(sc, "Monteur IA")
    aroll = f.ajouter(mon, "A-roll")
    f.ajouter(aroll, "20261207_185341_0000.mov", "file", b"ancienne", modifie=100)
    f.ajouter(aroll, "20261215_170007_0000.mov", "file", b"prise du 15", modifie=300)
    f.ajouter(aroll, "Suspense.mp3", "file", b"son", modifie=50)
    f.ajouter(aroll, "notes", "dir")
    f.ids = {"aroll": aroll, "sc": sc}
    return f


def client(faux, morceau=None):
    k = kdrive.Kdrive("jeton", DRIVE, racine="Common documents/LibertadIA", transport=httpx.MockTransport(faux))
    if morceau:
        k.MORCEAU = morceau
        k.SEUIL_MORCEAUX = morceau
    return k


def test_lister_suit_la_pagination_et_trie_du_plus_recent(faux):
    noms = [f["name"] for f in client(faux).lister("03-MARKETING/Scripts contenu/Monteur IA/A-roll", fichiers=True)]
    assert noms == ["20261215_170007_0000.mov", "20261207_185341_0000.mov", "Suspense.mp3"]


def test_chemin_avec_accents_decomposes_trouve(faux):
    faux.ajouter(faux.ids["sc"], unicodedata.normalize("NFD", "Identité"))
    assert client(faux).chemin_id("03-MARKETING/Scripts contenu/Identité")


def test_chemin_absent_dit_lequel(faux):
    with pytest.raises(kdrive.ErreurKdrive, match="Instagram"):
        client(faux).chemin_id("03-MARKETING/Scripts contenu/Instagram/jours")


def test_telecharger_suit_la_redirection(faux, tmp_path):
    sortie = client(faux).telecharger("03-MARKETING/Scripts contenu/Monteur IA/A-roll/20261215_170007_0000.mov", tmp_path)
    assert sortie.read_bytes() == b"prise du 15"


def test_deposer_cree_les_dossiers_et_garde_les_versions(faux, tmp_path):
    f = tmp_path / "R-20261215-1-9x16.mp4"
    f.write_bytes(b"x" * 1000)
    res = client(faux).deposer(f, "03-MARKETING/Scripts contenu/Instagram/jours/2026-12-15/R-20261215-1/export")
    assert res["size"] == 1000
    envoi = [a for a in faux.appels if a[1].endswith("/upload")][0]
    assert envoi[2]["conflict"] == "version"
    assert sorted(n["name"] for n in faux.enfants(faux.ids["sc"]) if n["type"] == "dir") == ["Instagram", "Monteur IA"]
    assert len([a for a in faux.appels if a[1].endswith("/directory")]) == 5  # Instagram, jours, 2026-12-15, R-…, export


def test_deposer_gros_fichier_par_morceaux(faux, tmp_path):
    f = tmp_path / "gros.mp4"
    f.write_bytes(bytes(range(256)) * 10)  # 2 560 octets, morceaux de 1 000
    res = client(faux, morceau=1000).deposer(f, "03-MARKETING/Scripts contenu/Monteur IA")
    assert sorted(faux.morceaux) == [1, 2, 3]
    assert faux.session["total_chunks"] == 3 and faux.session["conflict"] == "version"
    assert faux.contenus[res["id"]] == f.read_bytes()


def test_deposer_dossier_recursif(faux, tmp_path):
    v = tmp_path / "R-20261215-1"
    (v / "export").mkdir(parents=True)
    (v / "guide.json").write_text("{}")
    (v / "export" / "miniature.png").write_bytes(b"png")
    n = client(faux).deposer_dossier(v, "03-MARKETING/Scripts contenu/Instagram/jours/2026-12-15")
    assert n == 2
