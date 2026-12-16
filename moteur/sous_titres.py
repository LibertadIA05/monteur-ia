"""Sous-titres : lecture des repères relus, alignement sur la transcription au mot, regroupement par 2-3 mots.
Fonctions pures (pas d'accès au disque sauf mots_source). Les temps viennent de la transcription Voxtral (mots_<canal>.json)."""
import difflib
import json
import re
import unicodedata
from pathlib import Path

MAX_MOTS, MAX_SIGNES = 3, 18


def norm(mot):
    mot = unicodedata.normalize("NFD", mot.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in mot if not unicodedata.combining(c)))


def jetons(texte):
    """Découpe un texte balisé {O}...{B} en mots, chacun marqué clé (orange permanent) ou non."""
    res, cle = [], False
    for part in re.split(r"(\{O\}|\{B\})", texte):
        if part == "{O}":
            cle = True
        elif part == "{B}":
            cle = False
        else:
            for i, m in enumerate(part.split()):
                if res and i == 0 and m[0] in ",.?!":
                    res[-1]["mot"] += m  # ponctuation collée à une balise
                elif res and all(c in "?!:;" for c in m):
                    res[-1]["mot"] += " " + m
                else:
                    res.append({"mot": m, "cle": cle})
    return res


def mots_source(chemin_mots, debut, fin):
    """Mots de la transcription entre debut-0,15 et fin+0,15 (fichier mots_<canal>.json)."""
    donnees = json.loads(Path(chemin_mots).read_text(encoding="utf-8"))
    return [s for s in donnees["segments"] if debut - 0.15 <= s["start"] <= fin + 0.15]


def chronometrer(m, reperes, source):
    """Donne à chaque mot son temps source : le repère relu pour le 1er mot, la transcription au mot ensuite."""
    js = []
    for debut, texte in reperes:
        nouveaux = jetons(texte)
        if not nouveaux:
            continue
        nouveaux[0]["t"] = debut
        nouveaux[0]["repere"] = True
        js += nouveaux
    a = [norm(j["mot"]) for j in js]
    b = [norm(s["text"]) for s in source]
    for bloc in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(bloc.size):
            js[bloc.a + k].setdefault("t", source[bloc.b + k]["start"])
    connus = [i for i, j in enumerate(js) if "t" in j]
    for i, j in enumerate(js):
        if "t" not in j:  # mots non alignés : interpolés entre leurs voisins
            av = max((k for k in connus if k < i), default=None)
            ap = min((k for k in connus if k > i), default=None)
            t_av = js[av]["t"] if av is not None else m["debut"]
            t_ap = js[ap]["t"] if ap is not None else m["fin"]
            i_av = av if av is not None else 0
            i_ap = ap if ap is not None else len(js)
            j["t"] = t_av + (t_ap - t_av) * (i - i_av) / max(i_ap - i_av, 1)
    mini = m["debut"]  # temps croissants, jamais avant le repère de son groupe
    for j in js:
        if j.get("repere"):
            mini = max(mini, j["t"])
        j["t"] = max(j["t"], mini)
        mini = j["t"]
    return js


def grouper(js):
    """Groupes de 3 mots au plus, coupés à la ponctuation et à chaque repère ; un groupe = ce qui est à l'écran ensemble."""
    groupes, courant = [], []
    for j in js:
        if courant and (j.get("repere") or len(courant) >= MAX_MOTS
                        or sum(len(x["mot"]) + 1 for x in courant) + len(j["mot"]) > MAX_SIGNES):
            groupes.append(courant)
            courant = []
        courant.append(j)
        if j["mot"][-1] in ",.?!":
            groupes.append(courant)
            courant = []
    if courant:
        groupes.append(courant)
    return groupes


def texte_prevu(clip):
    """Le texte des sous-titres, sans balises (pour le contrôle)."""
    return " ".join(re.sub(r"\{.\}", "", x[1]) for m in clip["morceaux"] for x in m["sous_titres"])
