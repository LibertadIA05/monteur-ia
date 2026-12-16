# Moteur de montage — mode d'emploi

Une vidéo = un dossier avec la prise, un `guide.json` (morceaux gardés + sous-titres relus) et un `storyboard.json` (les scènes du haut). Aucune scène à écrire en JavaScript. Règles de style : `../Guide-de-montage-Martin-Schappler.html` (inchangées).

## De la prise à l'export

Toutes les commandes se lancent depuis `moteur/`. `<V>` = le dossier de la vidéo (ou son `guide.json`).

1. Déposer la prise dans `<V>/`. Fichier kDrive « en ligne seulement » : le copier d'abord dans `C:/Users/marti/AppData/Local/Temp/`.
   **Prise HDR** (iPhone en HLG : `ffprobe` montre `color_transfer=arib-std-b67`) : la convertir une fois en SDR 30 i/s avec la courbe du moteur (`monter.HDR_SDR`, `-vf "<HDR_SDR>,fps=30"`), ou mettre `"hdr": true` dans le guide. Courbe corrigée le 04/12/2026 : l'ancienne (mobius) donnait une image laiteuse, trop claire et rosée. Exemple : `Instagram/jours/2026-12-04/outils/reconvertir.py`.
2. Transcrire : `python transcrire.py "<prise.mp4>" --dossier "<V>" --vocab "CV,auxiliaire"` (écrit `mots_mix.json` et `transcription-lisible.txt` ; Mistral si `MISTRAL_API_KEY` est posée, sinon Whisper sur la machine, `voix.py`).
3. Choisir les morceaux : `python mots.py "<V>" 19 23` affiche les mots avec leurs temps. Écrire `guide.json` (voir plus bas).
4. Cadrer la tête : `python monter.py "<V>" --tetes` montre chaque morceau tel qu'il sera monté (partage ou plein écran), avec la couture, la croix du repère `cx, cy`, le haut des cheveux (vert) et le menton (bleu), et propose `visage {z, yf}` pour une tête entière. Le moteur avertit si la tête est coupée (moins de 40 px d'air au-dessus des cheveux, menton coupé). Si OpenCV est installé, `--auto-tete` propose `cx, cy`. Corriger dans `guide.json`.
5. Écrire `storyboard.json`, puis le vérifier : `python monter.py "<V>" --verifier` (erreurs, avertissements, débordements ; rien n'est rendu).
6. Regarder : `python monter.py "<V>" --apercu 2,8,14,22,30,38,46,52` écrit `<Temp>/monteur-<nom>/images/apercu.jpg` (4 colonnes). Ouvrir l'image.
7. Rendre : `python monter.py "<V>"` (navigateurs en parallèle, `--ouvriers N`). Export : champ `sortie` du guide, sinon `<V>/export/<nom>-9x16<suffixe>.mp4` (un export existant est mis de côté en `.bak-AAAAMMJJ-HHMM`).
8. Contrôler : `python controler.py "<V>"` (format, durée, -14 LUFS, crête, pauses, planche 1 image/s, voix entendue contre texte prévu).

Images de travail : `C:/Users/marti/AppData/Local/Temp/monteur-<nom>/`.

## guide.json

```json
{"nom": "mon-reel", "sortie": "export/mon-reel-9x16.mp4",
 "source": "prise.mp4", "largeur": 1080, "hauteur": 1920,
 "zones": {"haut": 960},
 "visage": {"z": 1.0, "yf": 1570}, "plein": {"z": 1.0, "yf": 720},
 "tete": {"cheveux": 550, "menton": 300},
 "morceaux": [
  {"debut": 1.75, "fin": 5.25, "canal": "mix", "cx": 1350, "cy": 2140,
   "sous_titres": [[1.80, "Un dirigeant m'a dit qu'il avait"], [3.50, "{O}30 CV{B} en attente."]]},
  {"debut": 156.2, "fin": 161.85, "canal": "mix", "cx": 1320, "cy": 2140, "plein_ecran": true, "sous_titres": [[156.26, "…"]]}]}
```
**Zones** : `zones: {"haut": 960}` = partage 50/50 (960 px pour la scène, 960 px pour le visage). Sans ce champ, l'ancien partage 1150 / 770 (les anciennes vidéos se remontent pareil). Les nouveaux guides écrivent `zones: {"haut": 960}`.
**Visage** : `visage {z, yf}` : `z` = largeur de l'image en multiple de 1080 (1 = pleine largeur), `yf` = ordonnée où se pose le repère `(cx, cy)`. Si `z` < 1 (la tête ne tient pas à pleine largeur), l'image se pose dans une carte aux coins arrondis (rayon 36 px, marge latérale égale, fond de page autour). Tête filmée de près (elle fait toute la hauteur de la zone) : `visage {"z": 0.85, "marge_v": 20}` garde des marges fines en haut et en bas, sinon la carte perd autant en hauteur qu'en largeur ; placer chaque morceau avec `cy` = haut des cheveux + (yf − 1020) / z (exemple : `R-20261120-2/outils/mesurer_tete.py`). `plein {z, yf}` règle le plein écran (en nouveaux guides, l'image couvre toujours tout le cadre).
**Tête** : `tete {cheveux, menton}` = pixels de la prise entre le repère `(cx, cy)` et le haut des cheveux / le menton. Sert au contrôle « tête entière, 40 px d'air » et à la proposition de `--tetes`.
**Moment plein écran** : un morceau avec `"plein": true` passe en plein écran (le haut blanc disparaît, coupe franche à l'entrée et à la sortie, sans balayage ni impact), avec ses propres sous-titres (Poppins Bold blanc 80 px, casse normale, sans boîte, vers 63 % de la hauteur, ombre douce, mot clé orange, pop de 0,1 s par groupe). La barre orange reste visible, tout en haut. Le storyboard ne dessine rien pendant ce moment ; un chapitre dont le début tombe dedans est décalé au morceau suivant (ou supprimé), et le moteur avertit si un bloc doit apparaître pendant un moment plein. Différent de `plein_ecran`, qui reste le plan de fin avec l'action.
**Musique** (facultative, demande de Martin du 22/11/2026 : une montée de suspense sous le hook) : `"musique": {"fichier": "suspense-rise.mp3", "debut": 0, "db": 4, "fondu": 0.15, "jusqua": "dans cette vidéo"}`. Le fichier se cherche dans le dossier de la vidéo, puis dans `moteur/bruitages/`. Elle passe sur la piste des bruitages, sous la voix ; `db` = gain appliqué au fichier (suspense-rise.mp3 : 5,6 s, du silence à -31 dB RMS ; à +4 dB, son sommet passe environ 13 dB sous la voix ; +10 dB, trop fort d'après Martin le 22/11) ; `fondu` = fondu de sortie, contre le clic d'un fichier qui s'arrête net. `jusqua` (facultatif, une phrase dite, repère comme au storyboard) : la musique est étirée ou resserrée (même hauteur) pour finir pile à la fin de cette phrase, par exemple la dernière du hook (`"jusqua": "d'être surpris"`, vidéo R-20261122-2). Le volume final reste calé à -14 LUFS.
**Vitesse** (règle du guide de montage depuis le 28/11/2026, validée par Martin : le hook en x1,25) : `"vitesse": 1.25` sur un morceau le rend 1,25 fois plus vite (image et voix, même hauteur de voix ; sous-titres, musique et storyboard suivent). Seulement sur le hook : le reste garde sa vitesse.
Chemins relatifs au dossier de la vidéo. `{O}…{B}` = mot clé orange. `plein_ecran` : plan de fin (un seul, le dernier). Champs facultatifs : `mots` (défaut `mots_<canal>.json`), `storyboard` (défaut `storyboard.json`), `hdr`, `gain` par morceau. L'action finale est dans le storyboard.

## storyboard.json — le format en bref

Une liste de **chapitres**. Chaque chapitre : `debut` (une phrase dite ; le 1er chapitre n'en a pas, il commence à 0 : titre dès la 1re image), `titre` (`*mot*` = orange, `|` = saut de ligne), des `blocs`. Chaque bloc : `"bloc": "<nom>"` + ses paramètres. Les moments (`quand`, `jusqua`, `ouvre`…) sont des **phrases de la transcription** : `"phrase"`, `"phrase#1"` (2e fois qu'elle est dite), `"phrase@+0.3"` (décalée de 0,3 s). Casse, accents et ponctuation sont ignorés. L'impact grave + balayage tombe au début de chaque chapitre sauf le premier (`"impact": false` pour le retirer) et à l'arrivée du plan de fin. Les blocs s'empilent sous le titre.

Options de chapitre : `titre_taille` (80 par défaut), `titre_ensuite {quand, texte}` (le titre change en cours de chapitre), `impact`. Avec `zones.haut` = 960, les blocs sont réduits à 83 % pour tenir et le contrôle de débordement vérifie la limite 920 px. Pour montrer le visage en grand : un moment plein écran (`"plein": true` sur le morceau), pas d'ouverture dans la scène (`trou` existe encore pour les anciennes vidéos, il n'est plus conseillé). Options communes à tous les blocs : `quand` (apparition du bloc, défaut début du chapitre), `clic` (clic léger à l'apparition).
Au niveau du storyboard : `action {question?, avant, mot, apres}` (plan de fin plein écran, une seule action), `impact_fin`.
**Page de calendrier sur le hook** (demande de Martin du 04/12/2026, calendrier de l'avent ; testée sur R-20261204-9) : `"calendrier_hook": {"numero": "5", "mois": "décembre", "jour_semaine": "samedi", "precedent": "4", "precedent_semaine": "vendredi"}`. Une page de calendrier (bandeau orange du mois, grand numéro, jour de la semaine) tombe en haut à gauche à 0,12 s, sur le hook en plein écran ; avec `precedent`, la page de la veille se détache vers 0,9 s et laisse la date du jour. Elle disparaît avec le hook (fin du premier moment plein écran). C'est la date de publication de la vidéo, pas un chiffre dit : pas de contrôle « chiffre non dit ».
**Pictogrammes de la vidéo** (28/11/2026, demande de Martin : des pictogrammes fidèles à ce qu'il dit, retravaillés à chaque vidéo) : `"icones": {"metre": "<svg viewBox=\"0 0 64 64\" …>…</svg>"}` au niveau du storyboard ; le nom s'utilise ensuite comme `icone` dans n'importe quel bloc. Trait ardoise `#1E293B` (recoloré en blanc sur carte sombre), fond `#fff`, accent `#F6742B`. Exemple : `Instagram/jours/2026-11-28/R-20261128-1/icones.json`.

## Les blocs

| Bloc | Paramètres (* = obligatoire) |
|---|---|
| `pastille` | `texte`*, `fond` (o orange, a ardoise), `taille` |
| `liste` | `items`* [{`texte`*, `quand`*}], `style` (pastille, coche). Emplacements vides, chaque ligne s'écrit quand elle est dite |
| `cartes` | `items`* [{`texte`*, `soustexte`, `soustexte_quand`, `icone`, `quand`, `clic`, `accent`, `sombre`, `sonne`, `tourne`}], `dispo` (colonne, ligne) |
| `compteur` | `valeur`*, `legende`*, `soustexte`, `suffixe`, `duree`, `icone` |
| `etapes` | `etapes`* [{`texte`*, `quand`*}], `epingle` (« on en est là »), `persistante` (barre fixe en haut jusqu'à la fin) |
| `telephone` | `legende`, `sonne`, `jusqua`, `bulle`, `bulle_quand` |
| `planning` | `jours` [textes], `lignes`, `legende`, `cases`* [{`quand`*, `col`*, `ligne`*, `accent`}] |
| `calendrier` | `mode` (defile : `defile`* [{`texte`*, `quand`*}] ; annee : `mois`, `points`), `legende` |
| `cadenas` | `gauche`*, `droite`* ({`texte`*, `icone`}), `pose`, `ouvre`*, `etiquette` {`texte`*, `quand`, `fond`} |
| `frise` | `jalons`* [{`texte`*}], `pion` (icône), `depart`*, `arrivee`*, `sortie` |
| `grille_icones` | `icone`, `nombre`*, `supplement`, `colonnes`, `jusqua`*, `supplement_quand` |
| `comparaison` | `gauche`* {`texte`*, `soustexte`, `soustexte_quand`, `icone`, `quand`, `barre`}, `droite`* {`texte`*, `icone`, `quand`} |
| `flux` | `source`*, `cible`* ({`texte`*, `icone`, cible : `soustexte`, `soustexte_quand`}), `elements`* [{`texte`*, `quand`*}], `anneau`, `anneau_fin` |
| `jauge` | `titre`*, `icone`, `pastille` {`texte`*, `quand`}, `gauche`, `droite`, `remplissage` (0 à 1), `jauge_quand` |
| `fiche` | `titre`*, `etiquette` {`texte`*, `quand`}, `rubrique`*, `rubrique_quand`, `champs`* [{`texte`*, `quand`*}], `tampon` {`texte`*, `quand`*} |
| `capture` | `fichier`* (mp4 ou image), `debut`, `fin` (secondes dans la capture), `vitesse` (1), `bandeau` (vrai = « Démo · données fictives », ou un texte), `hauteur` (760), `boucle`, `zoom` {`x`*, `y`*, `largeur`* (fractions 0 à 1 de la capture), `quand`, `jusqua`} |
| `vide` | rien : le titre seul |
| `js` | `code` ou `fichier` : porte de sortie. Reçoit `(c, zone, p)` ; ajouter ses éléments à `zone` ; `c.show(el, t, {dy, echelle, clic})`, `c.anime(t => …)`, `c.clic(t)`, `c.at("phrase")`, `ICO`, `icone()`, `D()` |

Icônes : cv, sablier, tel, facture, planning, enveloppe, horloge, personne, equipe, coche, doc, plume, loupe, euro, cloche, outil, maison, cadenas, ondes, calendrier, epingle, assiette.

**Capture** : seulement pour nos démos (données fictives). Les logiciels des autres (Ximi, Ogust…) restent des schémas (guide de montage). Le son de la capture n'est pas repris.

## Ce que le moteur contrôle pour vous

Avertissement de cadrage : tête coupée (moins de 40 px d'air, menton coupé ou collé au bord).
Erreur (le rendu s'arrête) : phrase repère introuvable dans les sous-titres (avec les phrases proches), bloc ou paramètre inconnu ou manquant, ordre des chapitres, premier chapitre non ancré à 0, fichier absent, zoom hors de l'image.
Avertissement : chiffre affiché qui n'est pas dans les sous-titres (le guide interdit un chiffre non dit), élément dit hors de son chapitre ou pendant un moment plein écran (invisible), plus de 4 s sans rien de nouveau, texte qui sort du cadre ou de sa carte (contrôle de débordement dans le navigateur).

## Exemple complet (la vidéo « 30 CV en attente »)

`exemples/cv-en-attente/` : `guide.json`, `storyboard.json`, `mots_mix.json` (ancien partage 1150/770, avec `trou`, gardé pour tester les anciennes vidéos). Exemple récent avec zones 960 et moments plein écran : `Instagram/jours/2026-11-20/R-20261120-1/`.

```json
{"version": 1,
 "action": {"question": "Combien de CV attendent votre réponse depuis ce matin ?", "avant": "Dites-le-moi en", "mot": "commentaire", "apres": "."},
 "chapitres": [
  {"titre": "*30 CV*|en attente.", "titre_taille": 96,
   "blocs": [
    {"bloc": "grille_icones", "icone": "cv", "nombre": 30, "supplement": 5, "jusqua": "30 CV en attente", "supplement_quand": "3 à 5"},
    {"bloc": "pastille", "texte": "+3 à 5 tous les jours", "quand": "3 à 5", "clic": true}]},
  {"debut": "pendant ce temps", "titre": "Pendant|ce *temps*…",
   "blocs": [
    {"bloc": "cartes", "items": [
      {"texte": "Le planning tourne", "icone": "planning", "quand": "le planning tourne", "clic": true},
      {"texte": "Le téléphone sonne", "icone": "tel", "quand": "le téléphone", "sonne": true},
      {"texte": "La facturation", "icone": "facture", "quand": "période de facturation"}]}]},
  {"debut": "le gros problème", "titre": "Le candidat, lui,|n'*attend pas*.",
   "blocs": [
    {"bloc": "frise", "quand": "un cv qui attend", "jalons": [{"texte": ""}, {"texte": ""}, {"texte": "3 jours"}],
     "depart": "un cv qui attend", "arrivee": "plus de 3 jours", "sortie": "partie ailleurs"}]},
  {"debut": "donc voici", "titre": "Ce qui peut se faire|*sans vous*.", "titre_taille": 72,
   "blocs": [
    {"bloc": "liste", "quand": "la liste des tâches", "items": [
      {"texte": "Le premier appel de qualification", "quand": "le premier appel"},
      {"texte": "Les relances", "quand": "les relances"}]}]}]}
```

## Tests et limites

- 04/12/2026 : calque et vidéo alignés à l'image près. Les deux flux sont renumérotés image par image avant la superposition (`graphe_video`, `settb=1/30,setpts=N`), et le calque compare des numéros d'image (`IMG`, `enPlein`, `finAtteinte`) : avant, une image au haut noir pouvait apparaître à la sortie d'un plein écran en pleine largeur (tests `tests/test_plein_frontiere.py`).

`python -m pytest tests -q` (lecture et validation du storyboard, chronologie, moments plein, zones et cadrage de la tête, sous-titres, extraction des captures).
- Détection automatique de la tête : demande OpenCV (`cv2`), absent de cette machine ; sans lui, réglage à la main avec `--tetes`.
- Les captures sont des images extraites à 30 i/s (le son n'est pas repris).
- Les blocs sont disposés en colonne sous le titre : pour une mise en page libre, utiliser le bloc `js`.
