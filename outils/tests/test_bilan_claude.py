"""Bilan d'un passage de Claude Code (journal stream-json) : coût, durée, tours, erreur."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import bilan_claude  # noqa: E402


def journal(tmp_path, evenements):
    p = tmp_path / "claude.jsonl"
    p.write_text("\n".join(json.dumps(e) if isinstance(e, dict) else e for e in evenements), encoding="utf-8")
    return p


def test_bilan_lit_le_dernier_resultat(tmp_path):
    p = journal(tmp_path, [{"type": "system", "subtype": "init"}, "ligne qui n'est pas du JSON",
                           {"type": "result", "subtype": "success", "is_error": False, "total_cost_usd": 4.2051, "duration_ms": 1830000,
                            "num_turns": 87, "result": "Montage déposé."}])
    b = bilan_claude.bilan(p)
    assert b == {"ok": True, "cout": 4.21, "minutes": 30.5, "tours": 87, "fin": "Montage déposé."}
    assert bilan_claude.phrase(b) == "Claude : fini en 30.5 min, 87 tours, 4.21 $ (coût lu dans le journal)."


def test_bilan_d_une_erreur_de_credit(tmp_path):
    p = journal(tmp_path, [{"type": "assistant", "message": {"content": [{"type": "text", "text": "Credit balance is too low"}]}},
                           {"type": "result", "subtype": "success", "is_error": True, "total_cost_usd": 0, "duration_ms": 650, "num_turns": 1,
                            "result": "Credit balance is too low"}])
    b = bilan_claude.bilan(p)
    assert b["ok"] is False and b["fin"] == "Credit balance is too low"
    assert bilan_claude.phrase(b).startswith("Claude : arrêté (Credit balance is too low)")


def test_bilan_sans_resultat(tmp_path):
    p = journal(tmp_path, [{"type": "system", "subtype": "init"}])
    assert bilan_claude.bilan(p) == {"ok": False, "cout": None, "minutes": None, "tours": None, "fin": "pas de résultat dans le journal"}


def test_bilan_d_un_serveur_arrete_a_sa_limite(tmp_path):
    """17/12/2026 : arrêté à 4 h, le bilan disait « None min, None tours, None $ »."""
    import time
    msg = lambda i, parent=None: {"type": "assistant", "parent_tool_use_id": parent, "message": {"id": i, "content": []}}
    p = journal(tmp_path, [{"type": "system", "subtype": "init"}, msg("m1"), msg("m1"), msg("m2"), msg("s1", parent="toolu_x")])
    b = bilan_claude.bilan(p, debut=time.time() - 240 * 60)
    assert b["tours"] == 2 and 239.9 <= b["minutes"] <= 240.1 and b["cout"] is None
    assert bilan_claude.phrase(b).startswith("Claude : arrêté (pas de résultat dans le journal) après 24")
    assert "coût inconnu" in bilan_claude.phrase(b)
