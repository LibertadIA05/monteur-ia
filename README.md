# Monteur IA

Le montage des vidéos courtes de Martin. Il tourne sur un serveur de GitHub, facturé sur les crédits API de Claude (Opus 5.5, effort xhigh), et ton PC peut rester éteint.

**Dépôt public depuis le 17/12/2026**, pour que les minutes de GitHub soient gratuites (en privé : 2 000 par mois, épuisées en décembre). Tout le monde peut lire le code, les tickets et les journaux ; seuls tes tickets et tes commentaires lancent un montage, et seuls tes collaborateurs peuvent écrire ici (limite renouvelée tous les 6 mois). La musique d'intro, sous licence inconnue, n'est pas dans le dépôt : le serveur la prend sur le kDrive.

## Monter depuis ton téléphone

1. **Filme**, puis dépose tes prises dans le kDrive, dossier `03-MARKETING/Scripts contenu/Monteur IA/A-roll/`, comme aujourd'hui.
2. **Ouvre un ticket** dans ce dépôt (appli GitHub : Issues, puis New). Le titre doit commencer par « Monte », par exemple :
   - « Monte le 17/12 » : les prises les plus récentes, avec la fiche de tournage du jour si elle existe ;
   - « Monte 20261215_170007_0000.mov » : cette prise-là.

   Ajoute ce que tu veux dans le texte du ticket : le jour de publication, une consigne. Avec « (essai) » dans le titre, tout va dans `Monteur IA/Essais/`, jamais dans le dossier du jour.
3. **Les serveurs montent**, en trois temps (depuis le 17/12/2026) : un serveur reconnaît les prises et fait le plan, puis chaque vidéo a son serveur, toutes en même temps, puis un dernier serveur range les légendes et répond. Mesuré le 17/12 sur les 5 prises du 15/12 : 16 min pour les préparer toutes en même temps (65 min à la suite avant) ; le montage d'une vidéo par Claude prenait 25 à 38 min. Le suivi, dans le ticket, coche chaque vidéo finie. La réponse donne :
   - ce qui a été coupé ;
   - tes phrases signalées ;
   - la durée de chaque vidéo ;
   - les planches ;
   - le dossier du kDrive, `Instagram/jours/AAAA-MM-JJ/`, où sont la vidéo, la miniature et les légendes.
4. **Une retouche** : réponds dans le ticket en commençant par `@claude`, par exemple « @claude enlève la carte du planning sur R-20261217-2 ».
5. **Pour publier** : `/reels valide AAAA-MM-JJ` sur ton PC, comme aujourd'hui. La programmation reste sur le PC.

## Ce qu'il y a dans le dépôt

| Dossier | Contenu |
|-|-|
| `moteur/` | Le moteur de montage : coupes, cadrage, sous-titres, scènes, rendu, contrôle. Mode d'emploi : `moteur/MODE-EMPLOI.md`. |
| `remotion/` | Les animations Remotion (série interview). |
| `miniatures/` | Les couvertures. |
| `charte/` | Les polices et les logos. |
| `guide/` | Le guide de montage et la méthode des Reels. |
| `outils/` | L'accès au kDrive, le plan d'un ticket, la préparation des prises, le suivi, les légendes, les planches, la trace de Claude, l'essai de rendu. |
| `CLAUDE.md` | Les consignes du monteur. |

Les vidéos ne passent jamais par GitHub : seulement par ton kDrive.

## Installation (une fois)

`outils/poser_secrets.ps1` pose sur GitHub la clé API Anthropic (et le jeton kDrive s'il manque). Rien ne s'affiche à l'écran. Le numéro du kDrive (3570197) et son dossier de départ (`Private`) sont des variables du dépôt. Pas de clé Mistral : la transcription se fait par Whisper sur le serveur.

## Vérifier sans dépenser

Chaque envoi sur `main` qui change du code lance `verifier` : les tests, puis un rendu complet d'un exemple sur une prise de synthèse, sans IA.
