"""Petits outils du montage en trois temps : le début de chaque prise (hooks.py), la trace lisible de Claude (trace_claude.py),
les légendes du jour (legendes.py)."""
import io
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import hooks  # noqa: E402
import legendes  # noqa: E402
import trace_claude  # noqa: E402


# ---- hooks.py ---------------------------------------------------------------------------------------------------------
def test_debut_du_texte():
    segs = [{"text": " Je", "start": 0.5, "end": 0.7}, {"text": " reviens,", "start": 0.7, "end": 1.0},
            {"text": " Si", "start": 31.7, "end": 32.0}, {"text": " tu", "start": 61.0, "end": 61.2}]
    assert hooks.debut_du_texte(segs, 60) == "[0.5] Je reviens, [31.7] Si"


# ---- trace_claude.py --------------------------------------------------------------------------------------------------
def test_trace_lisible_sans_image(tmp_path):
    lignes = [
        {"type": "system", "subtype": "init", "model": "claude-opus-5-5"},
        {"type": "system", "subtype": "thinking_tokens", "estimated_tokens": 50},
        {"type": "assistant", "message": {"content": [{"type": "text", "text": "Je découpe la 1re vidéo."},
                                                      {"type": "tool_use", "id": "toolu_1", "name": "Bash", "input": {"command": "ls\n" + "x" * 500}}]}},
        {"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": "toolu_1",
                                                  "content": [{"type": "image", "source": {"type": "base64", "data": "A" * 100000}}]}]}},
        {"type": "assistant", "parent_tool_use_id": "toolu_9", "message": {"content": [{"type": "tool_use", "id": "t2", "name": "Read",
                                                                                         "input": {"file_path": "/x/guide.json"}}]}},
        {"type": "result", "subtype": "success", "is_error": False, "total_cost_usd": 1.5, "duration_ms": 60000, "num_turns": 3},
    ]
    entree = io.StringIO("\n".join(json.dumps(l) for l in lignes) + "\nligne brute\n")
    sortie = io.StringIO()
    journal = tmp_path / "claude.jsonl"
    trace_claude.suivre(entree, sortie, journal)
    texte = sortie.getvalue()
    assert journal.read_text(encoding="utf-8").count("\n") == len(lignes) + 1  # le journal garde tout, image comprise
    assert "AAAA" not in texte and "[image]" in texte
    assert "Je découpe la 1re vidéo." in texte and "Bash : ls" in texte
    assert "thinking_tokens" not in texte
    assert "  ↳ Read : /x/guide.json" in texte  # un sous-agent est décalé
    assert max(len(l) for l in texte.splitlines()) <= 400
    assert texte.splitlines()[-2].startswith("fin : success, 3 tours, 1.5 $, 1.0 min")
    assert texte.splitlines()[-1] == "ligne brute"


# ---- legendes.py ------------------------------------------------------------------------------------------------------
def test_fusion_des_legendes(tmp_path):
    jour = tmp_path / "legendes.json"
    jour.write_text(json.dumps({"1": {"ig": "ancienne 1"}, "2": {"ig": "ancienne 2"}}, ensure_ascii=False), encoding="utf-8")
    nouvelle = tmp_path / "legende.json"
    nouvelle.write_text(json.dumps({"ig": "nouvelle 2", "li": "li 2", "rep_titre": "t", "rep": "r"}, ensure_ascii=False), encoding="utf-8")
    trois = tmp_path / "trois.json"
    trois.write_text(json.dumps({"ig": "nouvelle 3"}), encoding="utf-8")
    assert legendes.main([str(jour), f"R-20261215-2={nouvelle}", f"R-20261215-3={trois}"]) == 0
    d = json.loads(jour.read_text(encoding="utf-8"))
    assert list(d) == ["1", "2", "3"]
    assert d["1"] == {"ig": "ancienne 1"} and d["2"]["ig"] == "nouvelle 2" and d["3"] == {"ig": "nouvelle 3"}


def test_fusion_sans_fichier_du_jour(tmp_path):
    nouvelle = tmp_path / "l.json"
    nouvelle.write_text(json.dumps({"ig": "x"}), encoding="utf-8")
    jour = tmp_path / "jour" / "legendes.json"
    assert legendes.main([str(jour), f"R-20261215-10={nouvelle}"]) == 0
    assert json.loads(jour.read_text(encoding="utf-8")) == {"10": {"ig": "x"}}


def test_fusion_refuse_un_mauvais_id(tmp_path):
    nouvelle = tmp_path / "l.json"
    nouvelle.write_text("{}", encoding="utf-8")
    assert legendes.main([str(tmp_path / "legendes.json"), f"video-2={nouvelle}"]) == 1
