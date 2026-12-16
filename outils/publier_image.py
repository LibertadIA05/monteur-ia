"""Publie des images (planches, miniatures) sur la branche « planches » du dépôt et rend le Markdown à coller dans le ticket.

  python outils/publier_image.py <sous-dossier, ex. 2026-12-15/R-20261215-1> <image>...

À lancer dans la copie du dépôt du serveur (identifiants git d'actions/checkout). Rien n'est supprimé : une image du même nom
est remplacée dans un nouveau commit, l'ancienne reste dans l'historique de la branche."""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

BRANCHE = "planches"
AUTEUR = ["-c", "user.name=monteur-ia", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"]


def git(*args, cwd=None, verifier=True):
    return subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, check=verifier)


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    sous, images = argv[0].strip("/"), [Path(a).resolve() for a in argv[1:]]
    absentes = [str(i) for i in images if not i.is_file()]
    if absentes:
        sys.exit(f"images absentes : {absentes}")
    depot = os.environ.get("GITHUB_REPOSITORY") or git("remote", "get-url", "origin").stdout.strip().split("github.com/")[-1].removesuffix(".git")
    arbre = Path(tempfile.mkdtemp(prefix="planches-"))
    shutil.rmtree(arbre)
    existe = git("fetch", "origin", f"{BRANCHE}:{BRANCHE}", verifier=False).returncode == 0
    if existe:
        git("worktree", "add", str(arbre), BRANCHE)
    else:
        git("worktree", "add", "--orphan", "-b", BRANCHE, str(arbre))
    try:
        cible = arbre / sous
        cible.mkdir(parents=True, exist_ok=True)
        for i in images:
            shutil.copy(i, cible / i.name)
        git("add", "-A", cwd=arbre)
        if git("diff", "--cached", "--quiet", cwd=arbre, verifier=False).returncode:
            git(*AUTEUR, "commit", "-q", "-m", f"Planches {sous}", cwd=arbre)
            git("push", "-q", "origin", BRANCHE, cwd=arbre)
        for i in images:
            print(f"![{i.stem}](https://github.com/{depot}/blob/{BRANCHE}/{sous}/{i.name}?raw=true)")
    finally:
        git("worktree", "remove", "--force", str(arbre), verifier=False)


if __name__ == "__main__":
    main(sys.argv[1:])
