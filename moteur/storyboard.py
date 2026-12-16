"""Storyboard : lecture, validation et compilation pour le navigateur. Fonctions pures.

Un storyboard (storyboard.json) = une liste de chapitres ; chaque chapitre est ancré sur une phrase dite (« debut »),
a un titre, et une liste de blocs de la bibliothèque (scenes/blocs.js). Les repères de temps (« quand », « jusqua »…)
sont des phrases de la transcription : « phrase », « phrase#1 » (2e occurrence), « phrase@+0.3 » (décalage en secondes).
"""
import difflib
import json
import re
from pathlib import Path

import sous_titres

ICONES = ["cv", "sablier", "tel", "facture", "planning", "enveloppe", "horloge", "personne", "equipe", "coche", "doc", "plume",
          "loupe", "euro", "cloche", "outil", "maison", "cadenas", "ondes", "calendrier", "epingle", "assiette"]

COMMUN = {"quand": "phrase", "clic": "bool"}
# Schéma de chaque bloc. Types : texte, affiche (nombre montré à l'écran), nombre, bool, phrase (repère dit), icone,
# fichier, enum:a|b, ("liste", schéma), ("objet", schéma). Un « ! » final = obligatoire.
BLOCS = {
    "vide": {},
    "pastille": {"texte": "texte!", "fond": "enum:o|a", "taille": "nombre"},
    "liste": {"items": ("liste!", {"texte": "texte!", "quand": "phrase!"}), "style": "enum:pastille|coche"},
    "cartes": {"items": ("liste!", {"texte": "texte!", "soustexte": "texte", "soustexte_quand": "phrase", "icone": "icone", "quand": "phrase",
                                    "clic": "bool", "accent": "bool", "sombre": "bool", "sonne": "bool", "tourne": "bool"}),
               "dispo": "enum:colonne|ligne"},
    "compteur": {"valeur": "affiche!", "legende": "texte!", "soustexte": "texte", "suffixe": "texte", "duree": "nombre", "icone": "icone"},
    "etapes": {"etapes": ("liste!", {"texte": "texte!", "quand": "phrase!"}), "epingle": "bool", "persistante": "bool"},
    "telephone": {"legende": "texte", "sonne": "phrase", "jusqua": "phrase", "bulle": "texte", "bulle_quand": "phrase"},
    "planning": {"jours": ("liste_texte", None), "lignes": "nombre", "legende": "texte",
                 "cases": ("liste!", {"quand": "phrase!", "col": "nombre!", "ligne": "nombre!", "accent": "bool"})},
    "calendrier": {"mode": "enum:defile|annee", "legende": "texte", "mois": "nombre", "points": "phrase",
                   "defile": ("liste", {"texte": "texte!", "quand": "phrase!"})},
    "cadenas": {"gauche": ("objet!", {"texte": "texte!", "icone": "icone"}), "droite": ("objet!", {"texte": "texte!", "icone": "icone"}),
                "pose": "phrase", "ouvre": "phrase!", "etiquette": ("objet", {"texte": "texte!", "quand": "phrase", "fond": "enum:o|a"})},
    "frise": {"jalons": ("liste!", {"texte": "texte!"}), "pion": "icone", "depart": "phrase!", "arrivee": "phrase!", "sortie": "phrase"},
    "grille_icones": {"icone": "icone", "nombre": "affiche!", "supplement": "affiche", "colonnes": "nombre", "jusqua": "phrase!", "supplement_quand": "phrase"},
    "comparaison": {"gauche": ("objet!", {"texte": "texte!", "soustexte": "texte", "soustexte_quand": "phrase", "icone": "icone", "quand": "phrase", "barre": "phrase"}),
                    "droite": ("objet!", {"texte": "texte!", "icone": "icone", "quand": "phrase"})},
    "flux": {"source": ("objet!", {"texte": "texte!", "icone": "icone"}),
             "cible": ("objet!", {"texte": "texte!", "icone": "icone", "soustexte": "texte", "soustexte_quand": "phrase"}),
             "elements": ("liste!", {"texte": "texte!", "quand": "phrase!"}), "anneau": "phrase", "anneau_fin": "phrase"},
    "jauge": {"titre": "texte!", "icone": "icone", "pastille": ("objet", {"texte": "texte!", "quand": "phrase"}),
              "gauche": "texte", "droite": "texte", "remplissage": "nombre", "jauge_quand": "phrase"},
    "fiche": {"titre": "texte!", "etiquette": ("objet", {"texte": "texte!", "quand": "phrase"}), "rubrique": "texte!", "rubrique_quand": "phrase",
              "champs": ("liste!", {"texte": "texte!", "quand": "phrase!"}), "tampon": ("objet", {"texte": "texte!", "quand": "phrase!"})},
    "capture": {"fichier": "fichier!", "debut": "nombre", "fin": "nombre", "vitesse": "nombre", "bandeau": "bandeau", "hauteur": "nombre",
                "boucle": "bool", "zoom": ("objet", {"x": "nombre!", "y": "nombre!", "largeur": "nombre!", "quand": "phrase", "jusqua": "phrase"})},
    "js": {"code": "code", "fichier": "fichier"},
}
CHAPITRE = {"debut": "phrase", "titre": "texte!", "titre_taille": "nombre", "titre_ensuite": ("objet", {"quand": "phrase!", "texte": "texte!"}),
            "impact": "bool", "trou": ("objet", {"de": "phrase", "jusqua": "phrase!", "rx": "nombre", "ry": "nombre", "cx": "nombre"}),
            "blocs": ("liste", None)}
ACTION = {"question": "texte", "avant": "texte", "mot": "texte!", "apres": "texte"}
MOTS_CHIFFRES = {"un": 1, "une": 1, "deux": 2, "trois": 3, "quatre": 4, "cinq": 5, "six": 6, "sept": 7, "huit": 8, "neuf": 9, "dix": 10,
                 "onze": 11, "douze": 12, "quinze": 15, "vingt": 20, "trente": 30, "quarante": 40, "cinquante": 50, "soixante": 60, "cent": 100, "mille": 1000}
CALENDRIER_HOOK = {"numero": "code!", "mois": "code!", "jour_semaine": "code", "precedent": "code", "precedent_semaine": "code"}  # 04/12/2026 : la date de la vidéo sur une page de calendrier, pendant le hook (pas un chiffre dit : pas de contrôle)
FINS = (".jusqua", ".anneau_fin", ".sortie")  # repères de fin : ils peuvent tomber pendant un moment plein
ECART_MAX = 4.0  # secondes sans rien de nouveau dans un chapitre : avertissement (le guide dit un élément toutes les 2 s)


class Rapport:
    def __init__(self):
        self.erreurs, self.avertissements = [], []

    @property
    def ok(self):
        return not self.erreurs

    def texte(self):
        return "\n".join([f"ERREUR : {e}" for e in self.erreurs] + [f"avertissement : {a}" for a in self.avertissements])


def lire(chemin):
    chemin = Path(chemin)
    try:
        sb = json.loads(chemin.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise ValueError(f"storyboard introuvable : {chemin}")
    except json.JSONDecodeError as e:
        raise ValueError(f"storyboard illisible ({chemin.name}, ligne {e.lineno}) : {e.msg}")
    if not isinstance(sb, dict) or not isinstance(sb.get("chapitres"), list) or not sb["chapitres"]:
        raise ValueError("storyboard : « chapitres » doit être une liste non vide")
    return sb


# ---- repères de phrases ------------------------------------------------------------------------------------------

def analyser_repere(ref):
    """'phrase#1@+0.3' -> ('phrase', 1, 0.3)."""
    m = re.fullmatch(r"(.*?)(?:#(\d+))?(?:@([+-]?\d+(?:\.\d+)?))?", ref.strip())
    return m.group(1).strip(), int(m.group(2) or 0), float(m.group(3) or 0)


def jetons_guide(clip):
    """Les mots des sous-titres, dans l'ordre : [{'mot', 'norm'}]. C'est ce que cherche T() dans le navigateur."""
    res = []
    for m in clip["morceaux"]:
        for _, texte in m["sous_titres"]:
            for j in sous_titres.jetons(texte):
                res.append({"mot": j["mot"], "norm": sous_titres.norm(j["mot"]), "plein": bool(m.get("plein")) and not m.get("plein_ecran")})
    return res


def trouver(phrase, jetons, rang=0):
    """Index du premier mot de la rang-ième occurrence de la phrase, ou None. Même logique que T() du navigateur."""
    q = [sous_titres.norm(w) for w in phrase.split()]
    if not q:
        return None
    n = 0
    for i in range(len(jetons) - len(q) + 1):
        if all(jetons[i + k]["norm"] == w for k, w in enumerate(q)):
            if n == rang:
                return i
            n += 1
    return None


def proches(phrase, jetons, n=3):
    q = " ".join(sous_titres.norm(w) for w in phrase.split())
    k = max(len(phrase.split()), 1)
    fen = {" ".join(j["norm"] for j in jetons[i:i + k]): " ".join(j["mot"] for j in jetons[i:i + k]) for i in range(max(len(jetons) - k + 1, 0))}
    return [fen[c] for c in difflib.get_close_matches(q, list(fen), n=n, cutoff=0.5)]


def chiffres_de(texte):
    return {c.replace(",", ".") for c in re.findall(r"\d+(?:[.,]\d+)?", texte)}


def chiffres_dits(clip):
    """Chiffres présents dans les sous-titres (en chiffres ou en lettres)."""
    dits = set()
    for m in clip["morceaux"]:
        for _, texte in m["sous_titres"]:
            for j in sous_titres.jetons(texte):
                dits |= chiffres_de(j["mot"])
                if sous_titres.norm(j["mot"]) in MOTS_CHIFFRES:
                    dits.add(str(MOTS_CHIFFRES[sous_titres.norm(j["mot"])]))
    return dits


def sans_balises(texte):
    return texte.replace("*", "").replace("|", " ")


# ---- validation ---------------------------------------------------------------------------------------------------

class _Ctx:
    def __init__(self, clip, rapport, dossier):
        self.clip, self.r, self.dossier = clip, rapport, dossier
        self.jetons = jetons_guide(clip)
        self.dits = chiffres_dits(clip)
        self.reperes = []  # (index, chemin, ref)
        self.chap = 0

    def repere(self, ref, chemin):
        if not isinstance(ref, str) or not ref.strip():
            self.r.erreurs.append(f"{chemin} : repère vide ou non textuel")
            return
        phrase, rang, _ = analyser_repere(ref)
        i = trouver(phrase, self.jetons, rang)
        if i is None:
            aide = proches(phrase, self.jetons)
            self.r.erreurs.append(f"{chemin} : phrase repère introuvable dans les sous-titres : « {ref} »" + (f" (proches : {' | '.join(aide)})" if aide else ""))
            return
        if self.jetons[i].get("plein") and not chemin.endswith(FINS):
            self.r.avertissements.append(f"{chemin} : « {ref} » est dit pendant un moment plein écran : le haut est masqué, l'élément serait invisible"
                                         + (" (décaler le chapitre au morceau suivant, ou le supprimer)" if chemin.endswith(".debut") else ""))
        self.reperes.append((i, chemin, ref))

    def texte(self, valeur, chemin):
        for c in chiffres_de(sans_balises(valeur)):
            if c not in self.dits:
                self.r.avertissements.append(f"{chemin} : chiffre « {c} » affiché mais jamais dit dans les sous-titres")

    def nombre_affiche(self, valeur, chemin):
        if str(valeur).replace(",", ".") not in self.dits and str(int(valeur) if float(valeur).is_integer() else valeur) not in self.dits:
            self.r.avertissements.append(f"{chemin} : chiffre « {valeur} » affiché mais jamais dit dans les sous-titres")


def _valider_valeur(ctx, typ, v, chemin):
    base = typ.rstrip("!")
    if base == "texte":
        if not isinstance(v, str):
            ctx.r.erreurs.append(f"{chemin} : texte attendu")
        else:
            ctx.texte(v, chemin)
    elif base in ("code", "fichier"):
        if not isinstance(v, str):
            ctx.r.erreurs.append(f"{chemin} : texte attendu")
        elif base == "fichier" and ctx.dossier and not (ctx.dossier / v).exists():
            ctx.r.erreurs.append(f"{chemin} : fichier introuvable : {v}")
    elif base in ("nombre", "affiche"):
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            ctx.r.erreurs.append(f"{chemin} : nombre attendu")
        elif base == "affiche":
            ctx.nombre_affiche(v, chemin)
    elif base == "bool":
        if not isinstance(v, bool):
            ctx.r.erreurs.append(f"{chemin} : vrai/faux attendu")
    elif base == "bandeau":
        if not isinstance(v, (bool, str)):
            ctx.r.erreurs.append(f"{chemin} : vrai/faux ou texte attendu")
    elif base == "phrase":
        ctx.repere(v, chemin)
    elif base == "icone":
        connues = sorted(getattr(ctx, "icones", ICONES))
        if v not in connues:
            ctx.r.erreurs.append(f"{chemin} : icône inconnue « {v} » (proches : {', '.join(difflib.get_close_matches(str(v), connues, 3)) or ', '.join(connues[:6])})")
    elif base.startswith("enum:"):
        if v not in base[5:].split("|"):
            ctx.r.erreurs.append(f"{chemin} : valeur « {v} » inconnue (permis : {', '.join(base[5:].split('|'))})")


def _valider_objet(ctx, obj, schema, chemin, commun=None):
    if not isinstance(obj, dict):
        ctx.r.erreurs.append(f"{chemin} : objet attendu")
        return
    schema = {**(commun or {}), **schema}
    for cle, spec in schema.items():
        requis = (spec[0] if isinstance(spec, tuple) else spec).endswith("!")
        if requis and cle not in obj:
            ctx.r.erreurs.append(f"{chemin} : paramètre manquant « {cle} »")
    for cle, v in obj.items():
        if cle in ("bloc", "_id") or cle.startswith("_"):
            continue
        if cle not in schema:
            ctx.r.erreurs.append(f"{chemin} : paramètre inconnu « {cle} » (permis : {', '.join(sorted(schema))})")
            continue
        spec = schema[cle]
        if isinstance(spec, tuple):
            genre, sous = spec
            genre = genre.rstrip("!")
            if genre == "liste":
                if not isinstance(v, list) or (not v and spec[0].endswith("!")):
                    ctx.r.erreurs.append(f"{chemin}.{cle} : liste non vide attendue")
                elif sous is not None:
                    for k, it in enumerate(v):
                        _valider_objet(ctx, it, sous, f"{chemin}.{cle}[{k + 1}]")
            elif genre == "liste_texte":
                if not isinstance(v, list):
                    ctx.r.erreurs.append(f"{chemin}.{cle} : liste attendue")
                else:
                    for k, t in enumerate(v):
                        _valider_valeur(ctx, "texte", t, f"{chemin}.{cle}[{k + 1}]")
            elif genre == "objet":
                _valider_objet(ctx, v, sous, f"{chemin}.{cle}")
        else:
            _valider_valeur(ctx, spec, v, f"{chemin}.{cle}")


def valider(sb, clip, temps=None, pleins=()):
    """Valide un storyboard contre le guide (sous-titres). temps = temps de sortie de chaque mot des sous-titres
    (même ordre que jetons_guide) : si fourni, vérifie aussi le rythme ; pleins = plages [début, fin] des moments plein écran (en temps de sortie),
    qui ne comptent pas dans le rythme du haut. Retourne un Rapport."""
    r = Rapport()
    ctx = _Ctx(clip, r, clip.get("_dossier"))
    chaps = sb.get("chapitres", [])
    debuts = []
    if sb.get("version", 1) != 1:
        r.erreurs.append("version de storyboard inconnue (attendu : 1)")
    perso = sb.get("icones", {})  # 28/11/2026 : pictogrammes dessinés pour la vidéo, {nom: "<svg viewBox=…>…</svg>"}
    if not isinstance(perso, dict) or any(not isinstance(v, str) or not v.lstrip().startswith("<svg") or "viewBox" not in v for v in perso.values()):
        r.erreurs.append("storyboard : « icones » attend {nom: \"<svg viewBox=…>…</svg>\"}")
        perso = {}
    ctx.icones = set(ICONES) | set(perso)
    for k in set(sb) - {"version", "chapitres", "action", "impact_fin", "commentaire", "icones", "calendrier_hook"}:
        r.erreurs.append(f"storyboard : clé inconnue « {k} »")
    for i, ch in enumerate(chaps):
        nom = f"chapitre {i + 1}"
        if not isinstance(ch, dict):
            r.erreurs.append(f"{nom} : objet attendu")
            debuts.append(None)
            continue
        if i == 0:
            if ch.get("debut", 0) not in (0, None):
                r.erreurs.append(f"{nom} : le premier chapitre commence à 0 (titre dès la première image), pas sur une phrase")
            debuts.append(-1)
        else:
            if "debut" not in ch:
                r.erreurs.append(f"{nom} : « debut » manquant (phrase dite)")
                debuts.append(None)
            else:
                avant = len(ctx.reperes)
                ctx.repere(ch["debut"], f"{nom}.debut")
                debuts.append(ctx.reperes[-1][0] if len(ctx.reperes) > avant else None)
                if len(ctx.reperes) > avant:
                    ctx.reperes.pop()
        schema = {k: v for k, v in CHAPITRE.items() if k != "debut"}
        corps = {k: v for k, v in ch.items() if k != "debut"}
        ctx.chap = i
        avant = len(ctx.reperes)
        _valider_objet(ctx, corps, schema, nom)
        blocs = ch.get("blocs", [])
        if not isinstance(blocs, list):
            r.erreurs.append(f"{nom}.blocs : liste attendue")
            blocs = []
        for j, b in enumerate(blocs):
            chemin = f"{nom}.blocs[{j + 1}]"
            if not isinstance(b, dict) or "bloc" not in b:
                r.erreurs.append(f"{chemin} : objet avec « bloc » attendu")
                continue
            if b["bloc"] not in BLOCS:
                r.erreurs.append(f"{chemin} : bloc inconnu « {b['bloc']} » (proches : {', '.join(difflib.get_close_matches(str(b['bloc']), list(BLOCS), 3)) or ', '.join(BLOCS)})")
                continue
            _valider_objet(ctx, b, BLOCS[b["bloc"]], f"{chemin} ({b['bloc']})", COMMUN)
            if b["bloc"] == "js" and not (b.get("code") or b.get("fichier")):
                r.erreurs.append(f"{chemin} (js) : « code » ou « fichier » requis")
            if b["bloc"] == "capture" and isinstance(b.get("debut", 0), (int, float)) and isinstance(b.get("fin", 1e9), (int, float)) and b.get("fin", 1e9) <= b.get("debut", 0):
                r.erreurs.append(f"{chemin} (capture) : « fin » doit être après « debut »")
            if b["bloc"] == "capture" and isinstance(b.get("zoom"), dict):
                z = b["zoom"]
                if all(isinstance(z.get(c), (int, float)) for c in ("x", "y", "largeur")) and not (0 <= z["x"] < 1 and 0 <= z["y"] < 1 and 0 < z["largeur"] <= 1 and z["x"] + z["largeur"] <= 1.0001):
                    r.erreurs.append(f"{chemin} (capture).zoom : x, y et largeur sont des fractions de la capture (0 à 1) et la zone doit rester dans l'image")
        # repères du chapitre hors de sa plage
        ctx.reperes[avant:] = [(idx, ch_, ref, i) for idx, ch_, ref in ctx.reperes[avant:]]
    # ordre des chapitres
    connus = [(i, d) for i, d in enumerate(debuts) if d is not None]
    for (i1, d1), (i2, d2) in zip(connus, connus[1:]):
        if d2 <= d1:
            r.erreurs.append(f"chapitre {i2 + 1} : sa phrase de début est dite avant ou avec celle du chapitre {i1 + 1}")
    # repères dans leur chapitre
    bornes = {}
    for i, d in enumerate(debuts):
        if d is None:
            continue
        suivants = [x for x in debuts[i + 1:] if x is not None]
        bornes[i] = (d, suivants[0] if suivants else len(ctx.jetons) + 1)
    for entree in ctx.reperes:
        if len(entree) == 4:
            idx, chemin, ref, i = entree
            if i in bornes and not (bornes[i][0] <= idx < bornes[i][1]):
                r.avertissements.append(f"{chemin} : « {ref} » est dit hors du chapitre {i + 1} (l'élément serait invisible ou coupé)")
    # action
    act = sb.get("action")
    if act is not None:
        _valider_objet(ctx, act, ACTION, "action")
    if "calendrier_hook" in sb:
        _valider_objet(ctx, sb["calendrier_hook"], CALENDRIER_HOOK, "calendrier_hook")
    # rythme
    if temps is not None and len(temps) == len(ctx.jetons):
        for i in bornes:
            a, b = bornes[i]
            t_deb = 0.0 if i == 0 else temps[a]
            t_fin = temps[b] if b < len(temps) else None
            ev = sorted([t_deb] + [temps[e[0]] for e in ctx.reperes if len(e) == 4 and e[3] == i and a <= e[0] < b and not e[1].endswith((".jusqua", ".anneau_fin", ".sortie"))])
            if t_fin is not None:
                ev.append(t_fin)
            for x, y in zip(ev, ev[1:]):
                ecart = y - x - sum(max(0.0, min(y, b) - max(x, a)) for a, b in pleins)
                if ecart > ECART_MAX:
                    r.avertissements.append(f"chapitre {i + 1} : {ecart:.1f} s sans rien de nouveau à l'écran à partir de {x:.1f} s (le guide : un élément toutes les 2 s)")
    return r


# ---- compilation --------------------------------------------------------------------------------------------------

def action_finale(sb, clip):
    """L'action de fin : celle du storyboard, sinon celle du guide. Dict {question, avant, mot, apres}."""
    return sb.get("action") or clip.get("action") or {"avant": "", "mot": "", "apres": ""}


def action_html(act):
    q = f'<span style="display:block;font-size:46px;color:#334155;margin-bottom:14px">{act["question"]}</span>' if act.get("question") else ""
    return f'{q}{act.get("avant", "")} <em>{act["mot"]}</em>{act.get("apres", "")}' if act.get("mot") else q


def compiler(sb, clip):
    """Version envoyée au navigateur : action en HTML, fichiers js insérés, numéros de blocs."""
    res = json.loads(json.dumps(sb))
    res["action_html"] = action_html(action_finale(sb, clip))
    for i, ch in enumerate(res["chapitres"]):
        for j, b in enumerate(ch.get("blocs", [])):
            b["_id"] = f"c{i}b{j}"
            if b.get("bloc") == "js" and b.get("fichier"):
                b["code"] = (clip["_dossier"] / b["fichier"]).read_text(encoding="utf-8")
    return res


def captures(sb):
    """Les blocs capture du storyboard compilé : [(id, params)]."""
    return [(b["_id"], b) for ch in sb["chapitres"] for b in ch.get("blocs", []) if b.get("bloc") == "capture"]
