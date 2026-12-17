"""Range la légende de chaque vidéo dans le legendes.json de son jour : une clé par numéro de vidéo (R-20261215-2 → « 2 »),
les autres clés gardées telles quelles, une clé déjà là remplacée (vidéo remontée).

  python outils/legendes.py <legendes.json du jour> R-20261215-2=<legende.json> [R-20261215-3=<legende.json>…]

Le fichier du jour peut ne pas exister encore (il est créé)."""
import json
import re
import sys
from pathlib import Path

RE_ID = re.compile(r"R-\d{8}-(\d{1,2})")


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 0
    jour = Path(argv[0])
    d = json.loads(jour.read_text(encoding="utf-8")) if jour.exists() else {}
    for paire in argv[1:]:
        vid, _, chemin = paire.partition("=")
        m = RE_ID.fullmatch(vid)
        if not m or not chemin:
            print(f"« {paire} » : R-AAAAMMJJ-n=<legende.json> attendu", file=sys.stderr)
            return 1
        d[m.group(1)] = json.loads(Path(chemin).read_text(encoding="utf-8"))
    jour.parent.mkdir(parents=True, exist_ok=True)
    jour.write_text(json.dumps(dict(sorted(d.items(), key=lambda kv: int(kv[0]) if kv[0].isdigit() else 999)), ensure_ascii=False, indent=1),
                    encoding="utf-8")
    print(f"{jour} : clés {', '.join(d)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
