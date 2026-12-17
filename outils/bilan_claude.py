"""Bilan d'un passage de Claude Code, lu dans son journal (--output-format stream-json) : coût, durée, tours, erreur.

  python outils/bilan_claude.py <claude.jsonl> [--debut <secondes epoch>]   écrit une ligne ; code 1 si Claude s'est arrêté

Sans résultat dans le journal (serveur arrêté à sa limite de temps) : les tours sont comptés dans le journal, la durée part
de --debut, et le coût reste inconnu (la console Anthropic le donne)."""
import json
import sys
import time


def bilan(chemin, debut=None):
    resultat, messages = None, set()
    with open(chemin, encoding="utf-8", errors="replace") as f:
        for ligne in f:
            try:
                e = json.loads(ligne)
            except ValueError:
                continue
            if not isinstance(e, dict):
                continue
            if e.get("type") == "result":
                resultat = e
            elif e.get("type") == "assistant" and not e.get("parent_tool_use_id"):
                messages.add((e.get("message") or {}).get("id"))
    if resultat is None:
        minutes = round((time.time() - debut) / 60, 1) if debut else None
        return {"ok": False, "cout": None, "minutes": minutes, "tours": len(messages) or None, "fin": "pas de résultat dans le journal"}
    cout = resultat.get("total_cost_usd")
    duree = resultat.get("duration_ms")
    return {"ok": not resultat.get("is_error"), "cout": round(cout, 2) if cout is not None else None,
            "minutes": round(duree / 60000, 1) if duree is not None else None, "tours": resultat.get("num_turns"),
            "fin": (resultat.get("result") or "")[:300]}


def phrase(b):
    if b["cout"] is None and not b["ok"]:
        return (f"Claude : arrêté ({b['fin']}) après {b['minutes']} min et {b['tours']} tours ; coût inconnu "
                "(la console Anthropic le donne).")
    if not b["ok"]:
        return f"Claude : arrêté ({b['fin']}) après {b['minutes']} min, {b['tours']} tours, {b['cout']} $ (coût lu dans le journal)."
    return f"Claude : fini en {b['minutes']} min, {b['tours']} tours, {b['cout']} $ (coût lu dans le journal)."


if __name__ == "__main__":
    if len(sys.argv) not in (2, 4):
        sys.exit(__doc__)
    b = bilan(sys.argv[1], float(sys.argv[3]) if len(sys.argv) == 4 and sys.argv[2] == "--debut" else None)
    print(phrase(b))
    sys.exit(0 if b["ok"] else 1)
