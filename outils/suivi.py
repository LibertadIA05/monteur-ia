"""Coche une ligne du commentaire de suivi d'un ticket (« **Suivi du montage** »), sans effacer celles des autres serveurs.

  python outils/suivi.py <ticket> <marqueur> [résultat en une ligne] [--en-cours] [--echec]

Le marqueur est le début de la ligne : l'id d'une vidéo (R-20261215-2) ou le numéro d'une étape (4.). Le résultat remplace
ce qui suivait « : » sur cette ligne. --en-cours laisse la case vide ; --echec la laisse vide et met ❌ devant le résultat.
Plusieurs serveurs écrivent dans le même commentaire : on relit après chaque écriture et on réessaie si la ligne a été perdue.
Sans commentaire de suivi, rien n'est écrit (message, code 0) : le suivi ne doit jamais arrêter un montage."""
import json
import os
import random
import re
import subprocess
import sys
import time

TETE = "**Suivi du montage**"
AUTEUR = "github-actions[bot]"  # le jeton des serveurs (GITHUB_TOKEN) écrit sous ce nom
LIGNE = re.compile(r"^(\s*)- \[( |x)\] (.*)$")


def _cible(contenu, marqueur):
    return contenu == marqueur or (contenu.startswith(marqueur) and contenu[len(marqueur)] in " :·")


def cocher(corps, marqueur, texte="", fait=True, echec=False):
    lignes = corps.split("\n")
    for i, ligne in enumerate(lignes):
        m = LIGNE.match(ligne)
        if not m or not _cible(m.group(3), marqueur):
            continue
        contenu = m.group(3)
        if texte:
            contenu = contenu.split(" : ", 1)[0] + " : " + ("❌ " if echec else "") + texte
        case = "x" if fait and not echec else " "
        lignes[i] = f"{m.group(1)}- [{case}] {contenu}"
        return "\n".join(lignes)
    raise KeyError(f"aucune ligne « {marqueur} » dans le suivi")


def _gh(args, entree=None):
    return subprocess.run(["gh", *args], input=entree, capture_output=True, text=True, encoding="utf-8", check=True).stdout


def _attendre():
    time.sleep(random.uniform(1.5, 4))


def _commentaire_de_suivi(depot, ticket, gh):
    sortie = gh(["api", f"repos/{depot}/issues/{ticket}/comments", "--paginate", "--jq", ".[] | @json"])
    # dépôt public (17/12/2026) : seul le suivi écrit par les serveurs du dépôt compte, jamais celui d'un inconnu
    trouves = [c for c in (json.loads(l) for l in sortie.splitlines() if l.strip())
               if (c.get("body") or "").startswith(TETE) and (c.get("user") or {}).get("login") == AUTEUR]
    if not trouves:
        raise LookupError(f"pas de commentaire de suivi dans le ticket n° {ticket}")
    return trouves[-1]["id"]


def mettre_a_jour(depot, ticket, marqueur, texte="", fait=True, echec=False, gh=_gh, attendre=_attendre, essais=6):
    cid = _commentaire_de_suivi(depot, ticket, gh)
    for _ in range(essais):
        corps = json.loads(gh(["api", f"repos/{depot}/issues/comments/{cid}"]))["body"]
        nouveau = cocher(corps, marqueur, texte, fait, echec)
        if nouveau != corps:
            gh(["api", "-X", "PATCH", f"repos/{depot}/issues/comments/{cid}", "--input", "-"], entree=json.dumps({"body": nouveau}))
            attendre()
            corps = json.loads(gh(["api", f"repos/{depot}/issues/comments/{cid}"]))["body"]
        if cocher(corps, marqueur, texte, fait, echec) == corps:
            return
    raise RuntimeError(f"la ligne « {marqueur} » du suivi n'a pas tenu après {essais} essais")


def main(argv):
    options = {a for a in argv if a.startswith("--")}
    args = [a for a in argv if not a.startswith("--")]
    if len(args) < 2:
        print(__doc__)
        return 0
    depot = os.environ.get("GITHUB_REPOSITORY", "LibertadIA05/monteur-ia")
    try:
        mettre_a_jour(depot, args[0], args[1], args[2] if len(args) > 2 else "", fait="--en-cours" not in options, echec="--echec" in options)
    except (LookupError, RuntimeError, subprocess.CalledProcessError) as e:
        print(f"suivi non mis à jour : {e}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
