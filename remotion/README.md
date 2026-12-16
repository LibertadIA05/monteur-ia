# Monteur Remotion — LibertadIA

Les animations des vidéos courtes, par-dessus la plaque du moteur de montage (`../moteur/`). Depuis le 16/12/2026, toutes les vidéos passent par ici (Martin : « des animations et des pictogrammes mieux faits »).
Le moteur garde l'image et le son : coupes, pauses, cadrage de la tête, HDR vers SDR, voix, suspense sous le hook et volume. Remotion dessine le haut, les sous-titres, la barre, les changements de chapitre et le plan de fin. Le style suit le guide de montage de Martin (28/11/2026).
Licence Remotion : gratuite pour une société de 3 personnes au plus (lue le 08/12/2026, remotion.dev/license).

## Une vidéo, de la prise à l'export

1. Écrire le `guide.json` du moteur (MODE-EMPLOI du moteur), avec `zones: {"haut": 960}`.
2. Fabriquer la plaque, depuis `moteur/` : `python plaque_remotion.py "<dossier vidéo>"`. Elle s'écrit dans `public/<nom>/` : `plaque.mp4`, `son.wav` et `timeline.json`.
3. Écrire la scène dans `src/videos/<nom>.tsx` (exemple : `appels-18h.tsx`), puis l'ajouter à `src/videos/index.ts`.
4. Regarder :
   - `npm run studio` ouvre le studio dans le navigateur pour parcourir la vidéo image par image ;
   - ou `python plaque_remotion.py "<dossier>" --sans-plaque --images 2,8,14` sort une planche d'images fixes.
5. Rendre : `python plaque_remotion.py "<dossier>" --sans-plaque --rendre`. Cette commande rend la vidéo, la cale à -14 LUFS et l'écrit dans le champ `sortie` du guide.
6. Contrôler : `python controler.py "<dossier>"` (format, durée, volume, pauses, planche, ENTENDU/PRÉVU).

## La scène

Une scène est une liste de chapitres. Chaque chapitre commence par une phrase dite (`debut`) ; le premier commence à l'image 0. Chaque chapitre a sa `Scene` React, qui reçoit `debut` et `fin`, en images absolues.

Les moments se calent sur les phrases avec `at("phrase")`, qui donne l'image où commence la phrase, et `finAt("phrase")`, qui donne celle où elle finit. Les règles sont celles du moteur : `#1` pour la 2e fois qu'une phrase est dite, `@+0.3` pour un décalage ; casse, accents et ponctuation ne comptent pas. Ces règles sont testées par `npm test`.

Ce que gère `src/moteur/` :
- le haut blanc, coupé net pendant un moment plein écran ;
- le balayage orange et l'impact à chaque chapitre ;
- les sous-titres sur la couture, avec le mot dit en orange et un petit rebond, ou en blanc au centre pendant un moment plein écran ;
- la barre orange ;
- le plan de fin : logo de 44 px et une seule action ;
- les bruitages, aux niveaux du moteur.

Les mouvements disponibles dans `src/motion/` :
- `Titre` : mot à mot, du flou au net, avec un trait orange sous les mots orange ;
- `Question` : grisée, puis remplie au fil de la voix ;
- `Carte` : arrivée à ressort, avec un `clic` facultatif ;
- `Pastille` : la pastille numérotée orange ;
- `Picto` : des traits qui se dessinent, puis les accents orange ;
  - **Lucide d'abord** (`lucide.ts`, 2 200 icônes au trait, licence ISC, `LICENCE-lucide.txt`) : `<Picto def={lucide('phone-call', {orange: [0, 1]})} quand={…} taille={150} />`. Chercher un nom : `node scripts/pictos.mjs <mot anglais>` ; les éléments numérotés (indices de `orange`) : `node scripts/pictos.mjs --detail <nom>` ; voir l'icône : `https://lucide.dev/icons/<nom>`. Le trait est celui de Lucide (2 sur 24) ;
  - à la main, viewBox 100, seulement si Lucide n'a rien de juste : `pictos.ts` (série interview du 08/12) ;
- `Horloge` : sans chiffres.

Lignes rouges du guide : aucun chiffre à l'écran qui ne soit dit, aucun nom ni logo de logiciel, orange seul accent.

## Contenu de `public/`

- `fonts/` : Poppins et Inter, licences OFL jointes.
- `marque/` : `logo-sombre.png`.
- `sons/` : `clic`, `impact` et `balayage`, calculés par le moteur, donc sans licence ; `suspense-rise.mp3`, dont la licence est à préciser par Martin (voir `LICENCE-suspense-rise.md`).
