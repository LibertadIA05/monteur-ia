"""Trace lisible d'un passage de Claude Code (--output-format stream-json) dans le journal de GitHub.

  claude -p … --output-format stream-json --verbose | python outils/trace_claude.py --journal "$RUNNER_TEMP/claude.jsonl"

Le journal complet (images comprises) va dans le fichier, gardé en artefact ; l'écran n'affiche qu'une ligne courte par
action. Le 17/12/2026, le journal brut s'est arrêté net dans GitHub à la première image lue par Claude (une ligne de
plusieurs centaines de Ko) : on n'a rien su des 2 h 45 qui ont suivi."""
import json
import sys

LARGEUR = 300


def _court(texte, n=LARGEUR):
    texte = " ".join(str(texte).split())
    return texte if len(texte) <= n else texte[: n - 1] + "…"


def _resultat(contenu):
    if isinstance(contenu, list):
        return " ".join("[image]" if c.get("type") == "image" else c.get("text", "") for c in contenu if isinstance(c, dict))
    return str(contenu or "")


def _entree(nom, entree):
    for cle in ("command", "file_path", "pattern", "description", "prompt"):
        if entree.get(cle):
            return f"{nom} : {entree[cle]}"
    return f"{nom} : {json.dumps(entree, ensure_ascii=False)}"


def lignes(evenement):
    t = evenement.get("type")
    decale = "  ↳ " if evenement.get("parent_tool_use_id") else ""
    if t == "assistant":
        for c in evenement.get("message", {}).get("content", []):
            if c.get("type") == "text" and c.get("text", "").strip():
                yield decale + "» " + _court(c["text"])
            elif c.get("type") == "tool_use":
                yield decale + _court(_entree(c.get("name"), c.get("input") or {}))
    elif t == "user":
        contenu = evenement.get("message", {}).get("content")
        for c in contenu if isinstance(contenu, list) else []:
            if c.get("type") == "tool_result":
                yield decale + "  = " + _court(("ERREUR " if c.get("is_error") else "") + _resultat(c.get("content")), 200)
    elif t == "system" and evenement.get("subtype") == "init":
        yield f"Claude démarre ({evenement.get('model')})"
    elif t == "system" and evenement.get("subtype") == "api_retry":
        yield _court(f"API : nouvel essai ({json.dumps(evenement, ensure_ascii=False)})")
    elif t == "result":
        yield (f"fin : {evenement.get('subtype')}, {evenement.get('num_turns')} tours, {evenement.get('total_cost_usd')} $, "
               f"{round((evenement.get('duration_ms') or 0) / 60000, 1)} min")


def suivre(entree, sortie, journal):
    with open(journal, "a", encoding="utf-8") as j:
        for brute in entree:
            j.write(brute if brute.endswith("\n") else brute + "\n")
            j.flush()
            try:
                evenement = json.loads(brute)
            except ValueError:
                print(_court(brute), file=sortie, flush=True)
                continue
            if isinstance(evenement, dict):
                for l in lignes(evenement):
                    print(l, file=sortie, flush=True)


if __name__ == "__main__":
    if "--journal" not in sys.argv:
        sys.exit(__doc__)
    sys.stdin.reconfigure(encoding="utf-8", errors="replace")
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    suivre(sys.stdin, sys.stdout, sys.argv[sys.argv.index("--journal") + 1])
