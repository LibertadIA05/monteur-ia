"""Suivi du montage dans le ticket : chaque serveur coche sa ligne, sans effacer celle d'un autre."""
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import suivi  # noqa: E402

CORPS = """**Suivi du montage** (mis à jour au fil des étapes)

- [x] 1. Les prises : les 5 de A-roll du 15/12
- [x] 2. Le jour et la fiche : 15/12, fiche du 07/12
- [ ] 3. Les vidéos, une par serveur, en parallèle :
  - [ ] R-20261215-2 · Conversion · ChatGPT
  - [ ] R-20261215-12 · Large · le turnover
- [ ] 4. Légendes et livraison déposées sur le kDrive
- [ ] 5. Réponse dans le ticket"""


def test_cocher_une_video():
    nouveau = suivi.cocher(CORPS, "R-20261215-2", "54,4 s, contrôle OK (voix 99 %), déposée")
    assert "  - [x] R-20261215-2 · Conversion · ChatGPT : 54,4 s, contrôle OK (voix 99 %), déposée" in nouveau
    assert "  - [ ] R-20261215-12 · Large · le turnover" in nouveau  # l'id plus long n'est pas pris pour le court
    assert nouveau.count("\n") == CORPS.count("\n")


def test_cocher_remplace_l_ancien_resultat():
    une = suivi.cocher(CORPS, "R-20261215-12", "en cours", fait=False)
    assert "  - [ ] R-20261215-12 · Large · le turnover : en cours" in une
    deux = suivi.cocher(une, "R-20261215-12", "55,3 s, déposée")
    assert "  - [x] R-20261215-12 · Large · le turnover : 55,3 s, déposée" in deux


def test_cocher_une_etape():
    nouveau = suivi.cocher(CORPS, "4.", "legendes.json et livraison.md du 15/12")
    assert "- [x] 4. Légendes et livraison déposées sur le kDrive : legendes.json et livraison.md du 15/12" in nouveau
    assert suivi.cocher(nouveau, "4.", "") == nouveau


def test_echec():
    nouveau = suivi.cocher(CORPS, "R-20261215-2", "arrêtée (voir le journal)", fait=False, echec=True)
    assert "  - [ ] R-20261215-2 · Conversion · ChatGPT : ❌ arrêtée (voir le journal)" in nouveau


def test_ligne_absente():
    with pytest.raises(KeyError):
        suivi.cocher(CORPS, "R-20261215-9", "x")


class FauxGitHub:
    """Remplace gh : les commentaires du ticket en mémoire ; « perdre » simule un autre serveur qui écrit en même temps."""

    def __init__(self, perdre=0):
        self.commentaires = [{"id": 1, "body": "autre chose", "user": {"login": "LibertadIA05"}},
                             {"id": 7, "body": CORPS, "user": {"login": "github-actions[bot]"}}]
        self.perdre, self.ecritures = perdre, 0

    def __call__(self, args, entree=None):
        if args[:2] == ["api", "-X"]:
            cid = int(args[3].rsplit("/", 1)[1])
            corps = json.loads(entree)["body"]
            self.ecritures += 1
            if self.perdre:
                self.perdre -= 1
                corps = suivi.cocher(corps, "R-20261215-2", "écrasé par un autre", fait=False)
                corps = corps.replace(" : écrasé par un autre", "").replace("[x] R-20261215-12", "[ ] R-20261215-12")
            next(c for c in self.commentaires if c["id"] == cid)["body"] = corps
            return ""
        if args[1].endswith("/comments"):
            return "\n".join(json.dumps(c) for c in self.commentaires)
        cid = int(args[1].rsplit("/", 1)[1])
        return json.dumps(next(c for c in self.commentaires if c["id"] == cid))


def test_mettre_a_jour_dans_le_ticket():
    gh = FauxGitHub()
    suivi.mettre_a_jour("LibertadIA05/monteur-ia", 5, "R-20261215-12", "55,3 s", gh=gh, attendre=lambda: None)
    assert "[x] R-20261215-12 · Large · le turnover : 55,3 s" in gh.commentaires[1]["body"]
    assert gh.commentaires[0]["body"] == "autre chose"


def test_mettre_a_jour_reessaie_si_un_autre_serveur_a_ecrase():
    gh = FauxGitHub(perdre=1)
    suivi.mettre_a_jour("LibertadIA05/monteur-ia", 5, "R-20261215-12", "55,3 s", gh=gh, attendre=lambda: None)
    assert gh.ecritures == 2
    assert "[x] R-20261215-12 · Large · le turnover : 55,3 s" in gh.commentaires[1]["body"]


def test_sans_commentaire_de_suivi():
    gh = FauxGitHub()
    gh.commentaires = [{"id": 1, "body": "autre chose"}]
    with pytest.raises(LookupError):
        suivi.mettre_a_jour("LibertadIA05/monteur-ia", 5, "R-20261215-12", "x", gh=gh, attendre=lambda: None)


def test_un_faux_suivi_d_un_inconnu_est_ignore():
    """Dépôt public : un inconnu qui écrit un commentaire « Suivi du montage » après le vrai ne le remplace pas."""
    gh = FauxGitHub()
    gh.commentaires.append({"id": 9, "body": CORPS, "user": {"login": "un-inconnu"}})
    suivi.mettre_a_jour("LibertadIA05/monteur-ia", 5, "R-20261215-12", "55,3 s", gh=gh, attendre=lambda: None)
    assert "[x] R-20261215-12" in gh.commentaires[1]["body"]
    assert gh.commentaires[2]["body"] == CORPS
