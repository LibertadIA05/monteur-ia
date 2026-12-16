"""Le moteur tourne aussi sur un serveur Linux (GitHub Actions) : aucun chemin du PC de Martin, et chaque police,
logo ou projet dont il a besoin se trouve dans le dépôt (16/12/2026)."""
import re
from pathlib import Path
from urllib.parse import unquote

import plaque_remotion

MOTEUR = Path(__file__).resolve().parent.parent
DEPOT = MOTEUR.parent
CHEMIN_PC = re.compile(r"file:///[A-Za-z]:|\b[A-Za-z]:[/\\](?:Users|LibertadIA|Sites)")


def fichiers_du_depot():
    for motif in ("moteur/*.py", "moteur/scenes/*.html", "moteur/scenes/*.js", "guide/*.html", "outils/*.py", "miniatures/*.py",
                  "remotion/src/**/*.ts", "remotion/src/**/*.tsx", "remotion/scripts/*.mjs"):
        yield from DEPOT.glob(motif)


def test_aucun_chemin_du_pc():
    fautes = [f"{f.relative_to(DEPOT)}:{n}" for f in fichiers_du_depot()
              for n, ligne in enumerate(f.read_text(encoding="utf-8").splitlines(), 1) if CHEMIN_PC.search(ligne)]
    assert not fautes, f"chemins du PC : {fautes}"


def test_polices_et_logo_de_la_page_des_scenes_presents():
    page = MOTEUR / "scenes" / "moteur.html"
    liens = re.findall(r'url\("([^"]+)"\)|<img src="([^"]+)"', page.read_text(encoding="utf-8"))
    liens = [a or b for a, b in liens]
    assert len(liens) >= 4
    absents = [l for l in liens if not (page.parent / unquote(l)).is_file()]
    assert not absents, absents


def test_projet_remotion_dans_le_depot():
    assert (plaque_remotion.PROJET_DEFAUT / "package.json").is_file()
    assert plaque_remotion.PROJET_DEFAUT == DEPOT / "remotion"
