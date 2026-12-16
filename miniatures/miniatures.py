"""Miniatures (couvertures) des vidéos courtes, à la charte LibertadIA, dans le style « titre + mot surligné + carte + tête détourée ».
1080 x 1920 ; tout l'essentiel tient dans la zone 3:4 du centre (y 240 à 1680), celle que montre la grille du profil."""
import base64
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent
POLICES = (ICI.parent / "charte").as_uri() + "/"
LOGO = ICI.parent / "charte" / "Logo LibertadIA.png"


def b64(p):
    return "data:image/png;base64," + base64.b64encode(Path(p).read_bytes()).decode()


I = {  # icônes en ligne (style Lucide), trait 2
    "doc": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    "tableur": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    "planning": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    "maison": '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    "oreille": '<path d="M6 8.5a6 6 0 1 1 12 0c0 6-6 6-6 10a3 3 0 0 1-6 0"/><path d="M15 8.5a3 3 0 1 0-6 0"/>',
    "coeur": '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    "stylo": '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    "horloge": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "outil": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    "bouclier": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "chemise": '<path d="M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.3 2.2l.6 3.5a1 1 0 0 0 1 .8H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.1a1 1 0 0 0 1-.8l.6-3.5a2 2 0 0 0-1.3-2.2z"/>',
    "tel": '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    "cv": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="12" cy="12" r="2.5"/><path d="M8 18.5c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>',
    "loupe": '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    "anneau": '<circle cx="12" cy="14" r="7"/><path d="M9 3h6l-3 4z"/>',
    "assiette": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
    "balance": '<path d="M12 3v18M7 21h10M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/><path d="m16 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1z"/><path d="m2 16 3-8 3 8c-.9.7-1.9 1-3 1s-2.1-.3-3-1z"/>',
    "carte": '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
}


def num(n):  # numéro d'étape en orange, comme dans la vidéo
    return f'<b style="color:#F6742B;font-weight:700">{n}.</b> '


def ico(nom, coul="#1E293B", t=56):
    return f'<svg width="{t}" height="{t}" viewBox="0 0 24 24" fill="none" stroke="{coul}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{I[nom]}</svg>'


OUI = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>'
NON = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 9 6 6M15 9l-6 6"/></svg>'


def ligne(icone, texte, fin="", barre=False, pale=False):
    style = "text-decoration:line-through;text-decoration-thickness:4px;text-decoration-color:#EF4444;" if barre else ""
    coul = "#94A3B8" if pale else "#1E293B"
    return (f'<div class="l">{ico(icone, "#94A3B8" if pale else "#1E293B")}<span style="{style}color:{coul}">{texte}</span>'
            f'<span class="fin">{fin}</span></div>')


def page(v):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Poppins;font-weight:700;src:url("{POLICES}Poppins-Bold.ttf")}}
@font-face{{font-family:Poppins;font-weight:600;src:url("{POLICES}Poppins-SemiBold.ttf")}}
@font-face{{font-family:Inter;font-weight:100 900;src:url("{POLICES}Inter-Variable.ttf")}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:Inter;
 background:radial-gradient(ellipse 80% 55% at 50% 42%,#FFFDF8 0%,#FBF8F0 55%,#F2EBDA 100%)}}
.grain{{position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .6  0 0 0 0 .55  0 0 0 0 .45  0 0 0 .18 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}}
.titre{{position:absolute;top:300px;left:0;width:1080px;text-align:center}}
.t1{{font:700 {v.get("taille", 136)}px/1.02 Poppins;color:#1E293B;letter-spacing:-4px}}
.pill{{display:inline-block;margin-top:18px;background:#F6742B;color:#0A0A0A;font:700 {v.get("taille", 136)}px/1 Poppins;letter-spacing:-4px;
 padding:14px 44px 26px;border-radius:34px;box-shadow:0 10px 25px rgba(15,23,42,.12)}}
.carte{{position:absolute;left:170px;top:{v.get("carte_y", 690)}px;width:780px;background:#fff;border-radius:32px;padding:38px 44px 30px;
 box-shadow:0 1px 3px rgba(15,23,42,.08),0 24px 50px rgba(15,23,42,.14)}}
.tete{{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}}
.lab{{font:600 30px/1 Poppins;color:#64748B;text-transform:uppercase;letter-spacing:2px}}
.tag{{font:600 28px/1 Poppins;color:#fff;background:#1E293B;border-radius:999px;padding:12px 22px}}
.l{{display:flex;align-items:center;gap:26px;padding:20px 0;border-top:2px solid #F1F5F9;font:500 44px/1.15 Inter;color:#1E293B}}
.l span:first-of-type{{flex:1}}
.fin{{display:flex;align-items:center;gap:10px}}
.badge{{font:600 26px/1 Poppins;color:#0A0A0A;background:#FFE3D2;border-radius:999px;padding:10px 18px}}
.sous{{margin-top:26px;font:600 52px/1 Poppins;color:#1E293B}}
.pied{{margin-top:12px;font:500 30px/1.3 Inter;color:#64748B;text-align:center}}
.moi{{position:absolute;left:{v.get("tete_x", 20)}px;bottom:{v.get("tete_bas", 215)}px;height:{v.get("tete_h", 500)}px;transform:rotate(-4deg)}}
.app{{position:absolute;right:70px;bottom:300px;width:190px;height:190px;border-radius:46px;background:#0A0A0A;
 display:flex;align-items:center;justify-content:center}}
.app img{{width:150px}}
</style></head><body><div class="grain"></div>
<div class="titre"><div class="t1">{v["t1"]}</div><div class="pill">{v["t2"]}</div>{v.get("sous", "")}</div>
<div class="carte"><div class="tete"><span class="lab">{v["lab"]}</span>{('<span class="tag">' + v["tag"] + "</span>") if v.get("tag") else ""}</div>{v["lignes"]}{v.get("pied", "")}</div>
<img class="moi" src="{b64(ICI / v["tete"])}">
<div class="app"><img src="{b64(LOGO)}"></div>
</body></html>"""


V = {
    "1": {"t1": "Je ne viens pas", "t2": "de la tech", "taille": 112, "lab": "Ses journées", "tag": "Au bureau", "tete": "tete-1.png",
          "lignes": ligne("tableur", "Sur Excel") + ligne("planning", "Les plannings") + ligne("doc", "Les dossiers")
          + ligne("maison", "Chez la personne", NON, pale=True)},
    "2": {"t1": "Une tâche", "t2": "en trop", "lab": "Évaluation à domicile", "tag": "Démo", "tete": "tete-2.png",
          "lignes": ligne("oreille", "Écouter", OUI) + ligne("coeur", "Rassurer", OUI) + ligne("stylo", "Écrire pendant la visite", NON, barre=True),
          "pied": '<div class="pied">Entretien fictif · rien n\'est validé sans ta RS</div>'},
    "3": {"t1": "5 agences", "t2": "par mois", "lab": "Comment je travaille", "tag": "", "carte_y": 800, "tete_h": 450, "sous": '<div class="sous">Pas une de plus.</div>', "tete": "tete-3.png",
          "lignes": ligne("horloge", "1 h de diagnostic", '<span class="badge">Gratuit</span>') + ligne("doc", "Un plan d'action écrit")
          + ligne("outil", "L'installation") + ligne("bouclier", "La maintenance")},
    "20261121-1": {"t1": "8 000 €", "t2": "de formation", "lab": "Mon choix", "tag": "", "tete": "tete-20261121-1.png",
          "lignes": ligne("doc", "Une fiche de poste", NON, barre=True, pale=True) + ligne("horloge", "Payé au temps", NON, barre=True, pale=True)
          + ligne("outil", "Un seul métier", OUI) + ligne("maison", "L'aide à domicile", OUI)},
    "20261121-2": {"t1": "Une alliance", "t2": "qui glisse", "taille": 120, "lab": "Dénutrition", "tag": "Les repères", "tete": "tete-20261121-2.png",
          "lignes": ligne("anneau", "L'alliance qui glisse") + ligne("chemise", "Des vêtements qui flottent")
          + ligne("assiette", "Des assiettes moins finies") + ligne("balance", "Une pesée par mois", OUI),
          "pied": '<div class="pied">Semaine de la dénutrition · 16-22 novembre</div>'},
    "20261121-3": {"t1": "Fait pour", "t2": "toutes", "sous": '<div class="sous">les agences.</div>', "carte_y": 800, "tete_h": 450,
          "lab": "Le sur-mesure", "tag": "", "tete": "tete-20261121-3.png",
          "lignes": ligne("tableur", "Ton logiciel métier", '<span class="badge">Le socle</span>') + ligne("outil", "Des modules sur mesure", OUI)
          + ligne("maison", "À toi, pas à toutes", OUI)},
    "20261122-1": {"t1": "Arrête d'apprendre", "t2": "l'IA", "taille": 112, "lab": "Mon conseil", "tag": "", "tete": "tete-20261122-1.png",
          "lignes": ligne("outil", "Chaque nouvel outil", NON, barre=True, pale=True) + ligne("bouclier", "Les grands modèles", OUI)
          + ligne("loupe", "Un vrai besoin du marché", OUI)},
    "20261122-2": {"t1": "4 tâches", "t2": "à ne plus faire", "taille": 120, "lab": "30 agences rencontrées", "tag": "", "tete": "tete-20261122-2.png",
          "lignes": ligne("planning", "Le planning") + ligne("doc", "La traçabilité") + ligne("cv", "Le recrutement") + ligne("tel", "Le téléphone")},
    "20261122-3": {"t1": "Arrête de créer", "t2": "tes outils", "taille": 112, "lab": "Le vibe coding", "tag": "", "tete": "tete-20261122-3.png",
          "lignes": ligne("outil", "Un outil qui casse", NON) + ligne("horloge", "Chaque heure dans l'outil", NON)
          + ligne("bouclier", "Maintenance comprise", OUI)},
    "20261123-1": {"t1": "La France", "t2": "vieillit", "taille": 120, "lab": "En 2050", "tag": "", "tete": "tete-20261123-1.png",
          "lignes": ligne("maison", "23 millions de 60 ans ou plus") + ligne("coeur", "2,8 millions en perte d'autonomie")
          + ligne("chemise", "Qui va s'en occuper ?")},
    "20261123-2": {"t1": "Dans deux ans,", "t2": "ton agence ?", "taille": 112, "lab": "Ce que l'IA peut faire", "tag": "", "tete": "tete-20261123-2.png",
          "lignes": ligne("doc", "Le compte rendu d'évaluation") + ligne("planning", "Les remplaçants") + ligne("tel", "Décrocher en rendez-vous")},
    "20261123-3": {"t1": "Où héberger", "t2": "mon IA ?", "taille": 120, "lab": "Données de santé", "tag": "", "tete": "tete-20261123-3.png",
          "lignes": ligne("loupe", "Tu sais où ça part ?", NON) + ligne("bouclier", "Hébergeur certifié HDS, en France", OUI)
          + ligne("outil", "Microsoft Azure : passage en cours")},
    "20261124-1": {"t1": "Le meilleur logiciel", "t2": "n'existe pas", "taille": 100, "lab": "Ce qu'il faudrait", "tag": "", "tete": "tete-20261124-1.png",
          "lignes": ligne("tableur", "Le même pour toutes", NON, barre=True, pale=True) + ligne("doc", "Une base : Urssaf, crédit d'impôt")
          + ligne("outil", "Des modules sur mesure", OUI)},
    "20261124-2": {"t1": "L'erreur qui m'a", "t2": "coûté des clients", "taille": 100, "lab": "Ce que je fais maintenant", "tag": "", "tete": "tete-20261124-2.png",
          "lignes": ligne("loupe", "Le diagnostic d'abord") + ligne("doc", "Rien proposé avant les réponses")
          + ligne("outil", "Une démo réglée sur l'agence", OUI)},
    "20261124-3": {"t1": "L'IA, pas pour nous ?", "t2": "Droit dans le mur", "taille": 96, "lab": "Le baromètre IA", "tag": "", "tete": "tete-20261124-3.png",
          "lignes": ligne("loupe", "Mesurer, c'est utile") + ligne("outil", "Tester, c'est mieux", OUI)
          + ligne("horloge", "Par où on commence ?")},
    "20261125-1": {"t1": "Intégrer l'IA", "t2": "sans attendre", "taille": 112, "lab": "La porte de ton logiciel", "tag": "", "tete": "tete-20261125-1.png",
          "lignes": ligne("tableur", "Ximi : facturée au mois par l'éditeur") + ligne("doc", "Ogust : les clés dans ton compte")
          + ligne("loupe", "Apoweb : une toute petite porte")},
    "20261125-2": {"t1": "Ne plus subir", "t2": "l'admin", "taille": 120, "lab": "Pas besoin d'un humain", "tag": "", "tete": "tete-20261125-2.png",
          "lignes": ligne("doc", "Les lettres juridiques") + ligne("stylo", "Les réponses à l'administration")
          + ligne("outil", "Un assistant de plus au bureau", OUI)},
    "20261125-3": {"t1": "Les politiciens", "t2": "n'ont rien compris", "taille": 96, "lab": "Trois personnes aidées", "tag": "", "tete": "tete-20261125-3.png",
          "lignes": ligne("maison", "Le bénéficiaire, chez lui") + ligne("coeur", "L'aidant : sa fille, son mari")
          + ligne("outil", "Le salarié : un travail qui a du sens")},
    "20261126-1": {"t1": "Se déplacer", "t2": "pour un logiciel", "taille": 104, "lab": "Le problème", "tag": "", "tete": "tete-20261126-1.png",
          "lignes": ligne("doc", "Paiements pas reliés aux factures", NON) + ligne("stylo", "On relance l'éditeur")
          + ligne("maison", "On va le voir en vrai")},
    "20261126-2": {"t1": "Ça fait 10 mois", "t2": "entièrement voulu", "taille": 104, "lab": "Construit avec le client", "tag": "", "tete": "tete-20261126-2.png",
          "lignes": ligne("tel", "Appels : on s'adapte à Teams") + ligne("doc", "SMS : une appli rien que pour eux")
          + ligne("outil", "Deux SIM : un réglage ajouté", OUI)},
    "20261126-3": {"t1": "Un seul mot", "t2": "à la bouche", "taille": 112, "lab": "Pas que du code", "tag": "", "tete": "tete-20261126-3.png",
          "lignes": ligne("horloge", "Avant : du temps et de l'argent", barre=True, pale=True) + ligne("outil", "Aujourd'hui : une petite équipe + l'IA", OUI)
          + ligne("bouclier", "Il faut Ségur et un hébergeur HDS")},
    "20261128-1": {"t1": "Ton logiciel métier", "t2": "ou le sur-mesure ?", "taille": 100, "lab": "Le sur-mesure", "tag": "", "tete": "tete-20261128-1.png",
          "lignes": ligne("doc", "Si tu l'utilises à 50 %…") + ligne("outil", "On construit ce dont tu as besoin", OUI)
          + ligne("horloge", "Et l'IA évolue, chaque jour")},
    "20261128-2": {"t1": "L'IA ? Ça peut", "t2": "attendre 2028…", "taille": 104, "lab": "Pas de bon moment", "tag": "", "tete": "tete-20261128-2.png",
          "lignes": ligne("loupe", "Des signaux : ça tourne déjà") + ligne("horloge", "La peur : perdre temps et argent")
          + ligne("bouclier", "Pas atteint ? On retravaille sans frais", OUI)},
    "20261128-3": {"t1": "Les informations", "t2": "de tes bénéficiaires", "taille": 96, "lab": "Avant une IA, regarde", "tag": "", "tete": "tete-20261128-3.png",
          "lignes": ligne("loupe", "Conforme au RGPD ?") + ligne("doc", "Un DPA à signer ?")
          + ligne("bouclier", "Chez un hébergeur certifié HDS ?")},
    # calendrier de l'avent, jours 1 à 4 (fiche du 03/12, publiés le 04/12) : textes tirés des vidéos montées
    "20261203-4": {"t1": "Ses mails du matin", "t2": "triés pour toi", "taille": 96, "lab": "Calendrier de l'avent · jour 1", "tag": "", "tete": "tete-20261203-4.png",
          "lignes": ligne("horloge", "8 h, les mails tombent") + ligne("loupe", "Les urgences remontent en haut")
          + ligne("stylo", "Les réponses sont déjà écrites", OUI)},
    "20261203-5": {"t1": "Les fêtes", "t2": "sans y penser", "taille": 108, "lab": "Calendrier de l'avent · jour 2", "tag": "", "tete": "tete-20261203-5.png",
          "lignes": ligne("planning", "Les dates qui comptent") + ligne("coeur", "Le message aux familles")
          + ligne("stylo", "Prêt pour le 15, tu valides", OUI)},
    "20261203-6": {"t1": "Le contrat", "t2": "se remplit seul", "taille": 104, "lab": "Calendrier de l'avent · jour 3", "tag": "", "tete": "tete-20261203-6.png",
          "lignes": ligne("tel", "Ses papiers, depuis son téléphone") + ligne("doc", "Le contrat préparé tout seul")
          + ligne("stylo", "Tu valides, elle signe", OUI)},
    "20261203-7": {"t1": "La facturation", "t2": "de fin de mois", "taille": 100, "lab": "Calendrier de l'avent · jour 4", "tag": "", "tete": "tete-20261203-7.png",
          "lignes": ligne("planning", "Comparée au planning") + ligne("loupe", "Les écarts signalés")
          + ligne("stylo", "La relance déjà écrite", OUI)},
    # fiche du 04/12 (retour du salon, publiées du 05 au 07/12) : textes tirés des vidéos montées
    "20261204-1": {"t1": "L'éditeur,", "t2": "en face", "taille": 108, "lab": "Le projet de mon client", "tag": "", "tete": "tete-20261204-1.png",
          "lignes": ligne("doc", "On se renvoie la balle") + ligne("stylo", "La réponse par mail : pas la bonne", NON)
          + ligne("horloge", "Suspendu à un ticket ?")},
    "20261204-2": {"t1": "5 agences", "t2": "pilotes", "taille": 124, "lab": "Retour du salon", "tag": "", "tete": "tete-20261204-2.png",
          "lignes": ligne("oreille", "Encore et encore : l'IA, c'est flou") + ligne("outil", "Leur solution, construite avec elles")
          + ligne("coeur", "Des marges qui respirent", OUI)},
    "20261204-3": {"t1": "Marre d'être", "t2": "prises pour des cons", "taille": 92, "lab": "L'IA dans ton logiciel métier", "tag": "", "tete": "tete-20261204-3.png",
          "lignes": ligne("horloge", "Elle arrive très lentement") + ligne("tableur", "Pas d'amélioration majeure", NON)
          + ligne("loupe", "Et pendant ce temps, toi ?")},
    "20261204-4": {"t1": "Tu n'es pas", "t2": "informaticien", "taille": 112, "lab": "On s'occupe de tout", "tag": "", "tete": "tete-20261204-4.png",
          "lignes": ligne("loupe", "Un diagnostic de ton agence") + ligne("outil", "Le développement, l'intégration")
          + ligne("coeur", "La formation de tes équipes", OUI)},
    "20261204-5": {"t1": "Ce qui pourrit", "t2": "leur quotidien", "taille": 108, "lab": "84 agences · étude LibertadIA", "tag": "", "carte_y": 640, "tete_h": 380, "tete": "tete-20261204-5.png",
          "lignes": ligne("planning", "Planning et remplacements", '<span class="badge">36</span>')
          + ligne("tableur", "Freinées par l'éditeur, le réseau ou un prestataire", '<span class="badge">30</span>')
          + ligne("cv", "Le recrutement", '<span class="badge">27</span>') + ligne("doc", "La double saisie", '<span class="badge">25</span>')},
    "20261204-6": {"t1": "Le même logiciel", "t2": "pour tout le monde ?", "taille": 96, "lab": "Ta singularité", "tag": "", "tete": "tete-20261204-6.png",
          "lignes": ligne("planning", "Ménage ou handicap : pas les mêmes critères") + ligne("tableur", "Un outil identique : zéro singularité", NON)
          + ligne("outil", "Sur tes critères à toi", OUI)},
    # calendrier de l'avent, jours 5 à 7 (fiche du 04/12) : textes tirés des vidéos montées
    "20261204-9": {"t1": "Tes avis Google", "t2": "ont leur réponse", "taille": 96, "lab": "Calendrier de l'avent · jour 5", "tag": "", "tete": "tete-20261204-9.png",
          "lignes": ligne("loupe", "L'agent lit tous les avis") + ligne("coeur", "Les négatifs en premier")
          + ligne("stylo", "Les réponses sont prêtes", OUI)},
    "20261204-10": {"t1": "Le planning", "t2": "de Noël", "taille": 112, "lab": "Calendrier de l'avent · jour 6", "tag": "", "tete": "tete-20261204-10.png",
          "lignes": ligne("tel", "Les dispos arrivent de partout") + ligne("planning", "Il repère les trous")
          + ligne("stylo", "Un remplaçant pour chaque trou", OUI)},
    "20261204-11": {"t1": "Il te manque", "t2": "une auxiliaire", "taille": 104, "lab": "Calendrier de l'avent · jour 7", "tag": "", "tete": "tete-20261204-11.png",
          "lignes": ligne("doc", "L'annonce écrite et publiée") + ligne("cv", "Triées selon tes critères")
          + ligne("stylo", "Le message d'entretien prêt", OUI)},
    # montées le 07/12 (fiches du 04/12 et du 07/12, publiées du 08 au 12/12) : textes tirés des vidéos montées
    "20261204-7": {"t1": "Il n'attend plus", "t2": "son éditeur", "taille": 100, "lab": "Un dirigeant rencontré au salon", "tag": "", "tete": "tete-20261204-7.png",
          "lignes": ligne("horloge", "L'IA, tous les jours") + ligne("tableur", "Les logiciels ont peur de l'IA")
          + ligne("bouclier", "Encore faut-il le faire proprement", OUI)},
    "20261204-8": {"t1": "Les éditeurs", "t2": "ont peur", "taille": 120, "lab": "Et ils ont raison", "tag": "", "tete": "tete-20261204-8.png",
          "lignes": ligne("tableur", "Le logiciel, une rente") + ligne("outil", "Chaque module : ça coûte", NON)
          + ligne("coeur", "Chacun son logiciel métier", OUI)},
    "20261204-12": {"t1": "Le compte rendu", "t2": "déjà écrit", "taille": 100, "lab": "Calendrier de l'avent · jour 8", "tag": "", "tete": "tete-20261204-12.png",
          "lignes": ligne("tel", "Elle dicte une minute") + ligne("doc", "Rangé dans le bon dossier")
          + ligne("stylo", "Le mail à la famille est prêt", OUI)},
    "20261207-1": {"t1": "Changer", "t2": "un horaire", "taille": 116, "lab": "Calendrier de l'avent · jour 9", "tag": "", "tete": "tete-20261207-1.png",
          "lignes": ligne("doc", "Un mail de la famille") + ligne("planning", "Branché sur ton planning")
          + ligne("stylo", "La réponse est écrite", OUI)},
    "20261207-2": {"t1": "Une famille", "t2": "dimanche soir", "taille": 108, "lab": "Calendrier de l'avent · jour 10", "tag": "", "tete": "tete-20261207-2.png",
          "lignes": ligne("doc", "Le formulaire de ton site") + ligne("planning", "Deux intervenantes libres")
          + ligne("stylo", "Lundi matin, la réponse est écrite", OUI)},
    "20261207-3": {"t1": "Les dossiers", "t2": "de tes salariés", "taille": 100, "lab": "Calendrier de l'avent · jour 11", "tag": "", "tete": "tete-20261207-3.png",
          "lignes": ligne("doc", "Un titre de séjour qui expire") + ligne("loupe", "Une visite médicale à planifier")
          + ligne("stylo", "Les relances écrites à ta place", OUI)},
    "20261207-4": {"t1": "Attestations", "t2": "fiscales", "taille": 112, "lab": "Calendrier de l'avent · jour 12", "tag": "", "tete": "tete-20261207-4.png",
          "lignes": ligne("tableur", "Branché sur ta facturation") + ligne("loupe", "Chaque famille contrôlée")
          + ligne("stylo", "Les attestations sont prêtes", OUI)},
    "20261207-5": {"t1": "Sa place :", "t2": "chez la personne", "taille": 100, "lab": "Le vrai travail d'une responsable de secteur", "tag": "", "tete": "tete-20261207-5.png",
          "lignes": ligne("tel", "Les appels, les mails", NON) + ligne("planning", "Les plannings à changer", NON)
          + ligne("coeur", "Un café avec le bénéficiaire", OUI)},
    "20261207-6": {"t1": "Ce que je refuse", "t2": "d'automatiser", "taille": 96, "lab": "Pas pour les raisons que tu crois", "tag": "", "tete": "tete-20261207-6.png",
          "lignes": ligne("coeur", "La qualité, les relations humaines") + ligne("horloge", "Une heure par mois : ne rembourse pas", NON)
          + ligne("outil", "La tâche qui prend le plus de temps", OUI)},
    "20261130-1": {"t1": "Je tends le micro", "t2": "aux dirigeants", "taille": 100, "lab": "Salon des services à la personne", "tag": "", "tete": "tete-20261130-1.png",
          "lignes": ligne("oreille", "La parole directe des dirigeants") + ligne("doc", "Plutôt que les études")
          + ligne("coeur", "Libérer leur temps pour l'humain", OUI)},
    "20261130-2": {"t1": "Un lot à gagner", "t2": "au salon", "taille": 108, "lab": "Le quiz du salon", "tag": "", "tete": "tete-20261130-2.png",
          "lignes": ligne("doc", "10 questions, 7 bonnes réponses") + ligne("horloge", "Il trie tes mails avant ta journée")
          + ligne("stylo", "Il prépare tes brouillons", OUI)},
    "20261130-3": {"t1": "Cette agence", "t2": "fait autrement", "taille": 104, "lab": "Son logiciel, fait maison", "tag": "", "tete": "tete-20261130-3.png",
          "lignes": ligne("outil", "Un logiciel créé par eux-mêmes") + ligne("tableur", "Utilisé à 100 %")
          + ligne("bouclier", "Ce qui manque, sur mesure", OUI)},
    # fiche du 29/11 (tournée le 30/11) : textes tirés des vidéos montées
    "20261129-1": {"t1": "Pas 10K en 3 mois ?", "t2": "Tu rates ta vie", "taille": 100, "lab": "Neuf mois après", "tag": "", "tete": "tete-20261129-1.png",
          "lignes": ligne("bouclier", "Ses exigences") + ligne("coeur", "Ses craintes")
          + ligne("loupe", "Le diagnostic, avant tout", OUI)},
    "20261129-2": {"t1": "7 mois sans", "t2": "le moindre sou", "taille": 108, "lab": "La meilleure chose de l'année ?", "tag": "", "tete": "tete-20261129-2.png",
          "lignes": ligne("horloge", "Si je ne bosse pas, je ne mange pas") + ligne("outil", "Un coup de boost", OUI)
          + ligne("coeur", "Je vis du chômage, et j'en suis fier")},
    "20261129-3": {"t1": "En Serbie,", "t2": "pas d'aide à domicile ?", "taille": 82, "lab": "Ce sont les enfants", "tag": "", "tete": "tete-20261129-3.png",
          "lignes": ligne("maison", "Tous dans le même immeuble") + ligne("horloge", "En vacances, qui s'occupe de papy ?")
          + ligne("coeur", "En France : le crédit d'impôt", OUI)},
    # vidéo des coulisses de l'agent vocal (F&D, anonyme), publiée le 18/11 ; couverture faite le 28/11
    "20261118-1": {"t1": "Le plus long ?", "t2": "Pas l'agent", "taille": 112, "lab": "Installer un agent vocal", "tag": "", "tete": "tete-20261118-1.png",
          "lignes": ligne("doc", num(1) + "Le kick-off") + ligne("carte", num(2) + "La carte mentale")
          + ligne("tableur", num(3) + "Le logiciel métier", '<span class="badge">Le plus long</span>') + ligne("tel", num(4) + "La livraison")},
}

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    for k in (sys.argv[1:] or V):
        html = ICI / f"miniature-{k}.html"
        html.write_text(page(V[k]), encoding="utf-8")
        pg.goto(html.as_uri())
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(ICI / f"miniature-{k}.png"))
        print("ok", k)
    b.close()
