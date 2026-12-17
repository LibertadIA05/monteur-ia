"""Plan d'un ticket de montage : travail/plan.json, écrit par Claude au premier temps (le plan), lu par un serveur par vidéo.

  python outils/plan.py <plan.json>                  contrôle le plan ; écrit la liste des ids (JSON), code 1 s'il est faux
  python outils/plan.py <plan.json> --video <id>     la ligne d'une vidéo (JSON)
  python outils/plan.py <plan.json> --depot <id ou AAAA-MM-JJ>   le dossier du kDrive où déposer la vidéo, ou les fichiers du jour

Format :
  {"ticket": 5, "essai": false, "videos": [
    {"id": "R-20261215-2",                         le dossier du jour vient de l'id : jours/2026-12-15/R-20261215-2
     "prises": ["20261215_170432_0000.mov"],       dans A-roll, dans l'ordre (plusieurs : mises bout à bout)
     "vocab": "LibertadIA,SAAD,DIAGNOSTIC",        facultatif : mots du métier pour la transcription, sans espace
     "fiche": {"jour": "2026-12-07", "video": "R-20261207-8"},   facultatif : la ligne de la fiche de tournage
     "type": "Conversion", "sujet": "ChatGPT et les miracles", "hook": "Si tu utilises ChatGPT…"}]}   facultatifs, pour le suivi

« essai » (titre du ticket avec « (essai) ») : tout se dépose dans Monteur IA/Essais/ticket-<n>/, jamais dans le dossier du
jour, qui peut porter des vidéos déjà programmées.
Les valeurs servent de noms de serveurs et de dossiers : elles sont contrôlées ici, pas seulement relues."""
import json
import re
import sys

MAX_VIDEOS = 12
RE_ID = re.compile(r"R-(\d{4})(\d{2})(\d{2})-\d{1,2}")
RE_JOUR = re.compile(r"\d{4}-\d{2}-\d{2}")
RE_PRISE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*\.(mov|mp4)", re.IGNORECASE)
RE_VOCAB = re.compile(r"[\w’'.+,-]*")
TEXTES = ("type", "sujet", "hook")
JOURS = "03-MARKETING/Scripts contenu/Instagram/jours"
ESSAIS = "03-MARKETING/Scripts contenu/Monteur IA/Essais"


def _verifier_video(v, n):
    ou = f"vidéo n° {n}"
    if not isinstance(v, dict):
        raise ValueError(f"{ou} : un objet est attendu")
    if not isinstance(v.get("id"), str) or not RE_ID.fullmatch(v["id"]):
        raise ValueError(f"{ou} : id « {v.get('id')} » au format R-AAAAMMJJ-n attendu")
    ou = v["id"]
    prises = v.get("prises")
    if not isinstance(prises, list) or not prises or not all(isinstance(p, str) and RE_PRISE.fullmatch(p) for p in prises):
        raise ValueError(f"{ou} : prises {prises!r} : une liste de noms de fichiers .mov ou .mp4 du dossier A-roll")
    vocab = v.get("vocab", "")
    if not isinstance(vocab, str) or not RE_VOCAB.fullmatch(vocab):
        raise ValueError(f"{ou} : vocab « {vocab} » : des mots séparés par des virgules, sans espace")
    fiche = v.get("fiche")
    if fiche is not None and not (isinstance(fiche, dict) and isinstance(fiche.get("jour"), str) and RE_JOUR.fullmatch(fiche["jour"])
                                  and isinstance(fiche.get("video"), str) and RE_ID.fullmatch(fiche["video"])):
        raise ValueError(f"{ou} : fiche {fiche!r} : {{\"jour\": \"AAAA-MM-JJ\", \"video\": \"R-AAAAMMJJ-n\"}} attendu")
    for champ in TEXTES:
        if champ in v and not (isinstance(v[champ], str) and len(v[champ]) <= 300):
            raise ValueError(f"{ou} : {champ} : un texte de 300 signes au plus")
    return {**v, "vocab": vocab}


def verifier(donnees):
    if not isinstance(donnees, dict) or not isinstance(donnees.get("videos"), list):
        raise ValueError("le plan doit avoir une liste « videos »")
    essai = donnees.get("essai", False)
    if not isinstance(essai, bool):
        raise ValueError("essai : true ou false")
    if essai and not (isinstance(donnees.get("ticket"), int) and donnees["ticket"] > 0):
        raise ValueError("un essai a besoin du numéro du ticket (« ticket »)")
    videos = donnees["videos"]
    if len(videos) > MAX_VIDEOS:
        raise ValueError(f"{len(videos)} vidéos : {MAX_VIDEOS} au plus par ticket")
    propres = [_verifier_video(v, n) for n, v in enumerate(videos, 1)]
    vus = set()
    for v in propres:
        if v["id"] in vus:
            raise ValueError(f"{v['id']} est deux fois dans le plan")
        vus.add(v["id"])
    return {**donnees, "essai": essai, "videos": propres}


def lire(chemin):
    with open(chemin, encoding="utf-8") as f:
        return verifier(json.load(f))


def ids(donnees):
    return [v["id"] for v in donnees["videos"]]


def video(donnees, vid):
    for v in donnees["videos"]:
        if v["id"] == vid:
            return v
    raise KeyError(f"{vid} n'est pas dans le plan")


def jour(vid):
    a, m, j = RE_ID.fullmatch(vid).groups()
    return f"{a}-{m}-{j}"


def dossier(vid):
    return f"travail/jours/{jour(vid)}/{vid}"


def depot(donnees, cle):
    """Le dossier du kDrive d'une vidéo (son id) ou d'un jour (AAAA-MM-JJ : legendes.json, livraison.md)."""
    if RE_ID.fullmatch(cle):
        return f"{depot(donnees, jour(cle))}/{cle}"
    if not RE_JOUR.fullmatch(cle):
        raise KeyError(f"« {cle} » : un id R-AAAAMMJJ-n ou un jour AAAA-MM-JJ")
    return f"{ESSAIS}/ticket-{donnees['ticket']}/{cle}" if donnees["essai"] else f"{JOURS}/{cle}"


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    try:
        d = lire(argv[0])
        if "--video" in argv:
            print(json.dumps(video(d, argv[argv.index("--video") + 1]), ensure_ascii=False))
        elif "--depot" in argv:
            print(depot(d, argv[argv.index("--depot") + 1]))
        else:
            print(json.dumps(ids(d)))
    except (ValueError, KeyError, OSError) as e:
        print(f"plan refusé : {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
