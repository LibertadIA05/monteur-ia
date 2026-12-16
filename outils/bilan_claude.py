"""Bilan d'un passage de Claude Code, lu dans son journal (--output-format stream-json) : coût, durée, tours, erreur.

  python outils/bilan_claude.py <claude.jsonl>     écrit une ligne ; code 1 si Claude s'est arrêté sur une erreur"""
import json
import sys


def bilan(chemin):
    resultat = None
    with open(chemin, encoding="utf-8", errors="replace") as f:
        for ligne in f:
            try:
                e = json.loads(ligne)
            except ValueError:
                continue
            if isinstance(e, dict) and e.get("type") == "result":
                resultat = e
    if resultat is None:
        return {"ok": False, "cout": None, "minutes": None, "tours": None, "fin": "pas de résultat dans le journal"}
    cout = resultat.get("total_cost_usd")
    duree = resultat.get("duration_ms")
    return {"ok": not resultat.get("is_error"), "cout": round(cout, 2) if cout is not None else None,
            "minutes": round(duree / 60000, 1) if duree is not None else None, "tours": resultat.get("num_turns"),
            "fin": (resultat.get("result") or "")[:300]}


def phrase(b):
    if not b["ok"]:
        return f"Claude : arrêté ({b['fin']}) après {b['minutes']} min, {b['tours']} tours, {b['cout']} $ (coût lu dans le journal)."
    return f"Claude : fini en {b['minutes']} min, {b['tours']} tours, {b['cout']} $ (coût lu dans le journal)."


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    b = bilan(sys.argv[1])
    print(phrase(b))
    sys.exit(0 if b["ok"] else 1)
