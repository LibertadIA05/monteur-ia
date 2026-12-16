// « Le recrutement sur une plateforme généraliste » : interview au studio, rush DJI 0010 de 1353 à 1401 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/recrutement-plateformes/guide.json. Pas de question à l'écran (celle de 1335 nomme un éditeur).
// Aucun nom de plateforme, ni dit ni écrit : la plateforme est un schéma. Aucun chiffre à l'écran.
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, MARGE, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE} from '../motion/pictos.ts';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 44px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

// ---- Pictogrammes dessinés d'après ses phrases (viewBox 100 x 100) ------------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « faites pour tout le monde » : une personne quelconque. */
const PERSONNE: DefPicto = {traits: [cercle(50, 30, 15), buste(50, 30, 15, 28, 94)]};
/** « pour tous les secteurs d'activité » : ce qui distingue les métiers, posé sur la même personne. */
const CASQUE: DefPicto = {traits: ['M 34 25 C 34 6 66 6 66 25', 'M 28 26 L 72 26']};
const TOQUE: DefPicto = {traits: ['M 38 19 L 38 9 C 30 9 30 -3 39 -1 C 41 -8 59 -8 61 -1 C 70 -3 70 9 62 9 L 62 19 Z']};
const CRAVATE: DefPicto = {traits: ['M 46 52 L 54 52 L 52 58 L 55 78 L 50 84 L 45 78 L 48 58 Z']};
const ACCESSOIRES: (DefPicto | null)[] = [CASQUE, null, TOQUE, CRAVATE, null, CASQUE, TOQUE, null, CRAVATE, CASQUE, null, TOQUE];

/** « votre meilleur auxiliaire de vie » / « son travail, c'est d'aider » : elle soutient une personne âgée (canne), le cœur. */
const AUXILIAIRE: DefPicto = {
	traits: [
		cercle(30, 28, 11),
		buste(30, 28, 11, 18, 92),
		cercle(72, 40, 9),
		'M 58 92 C 58 70 62 59 72 56 C 82 59 86 70 86 92',
		'M 95 64 L 95 93',
		'M 95 64 C 95 58 89 58 89 62',
		'M 44 68 C 50 64 56 63 61 66',
	],
	pleins: ['M 30 76 C 24 72 21 68 23 64 C 25 61 29 61 30 64 C 31 61 35 61 37 64 C 39 68 36 72 30 76 Z'],
};

/** « qui va être finalement commerciale » : la cravate et la courbe des ventes. */
const COMMERCIALE: DefPicto = {
	traits: [cercle(34, 30, 12), buste(34, 30, 12, 22, 92), 'M 30 55 L 38 55 L 36 60 L 39 79 L 34 85 L 29 79 L 32 60 Z'],
	accents: ['M 60 50 L 70 38 L 78 44 L 94 24', 'M 85 24 L 94 24 L 94 33'],
};

/** « c'est d'aider les familles » : deux parents, un enfant, le cœur au-dessus. */
const FAMILLE: DefPicto = {
	traits: [cercle(22, 36, 10), buste(22, 36, 10, 15, 92), cercle(78, 36, 10), buste(78, 36, 10, 15, 92), cercle(50, 56, 8), buste(50, 56, 8, 12, 92)],
	pleins: ['M 50 30 C 42 24 39 19 41 15 C 43 11 48 11 50 15 C 52 11 57 11 59 15 C 61 19 58 24 50 30 Z'],
};

/** « des jardiniers » : l'arrosoir et la pousse. */
const JARDINIER: DefPicto = {
	traits: [rectArrondi(12, 46, 46, 36, 6), 'M 20 46 C 20 30 50 30 50 46', 'M 58 56 L 78 40', 'M 74 36 L 82 44'],
	accents: ['M 86 93 L 86 76', 'M 86 81 C 78 80 75 74 77 69 C 83 71 86 75 86 81', 'M 86 78 C 92 75 96 70 94 64 C 88 66 86 71 86 78'],
};

/** « des assistantes d'aide à domicile » : la maison, le cœur dedans. */
const AIDE_DOMICILE: DefPicto = {
	traits: ['M 10 50 L 50 16 L 90 50', 'M 20 42 L 20 88 L 80 88 L 80 42'],
	pleins: ['M 50 78 C 39 70 35 64 38 58 C 41 53 47 54 50 59 C 53 54 59 53 62 58 C 65 64 61 70 50 78 Z'],
};

/** « des nounous » : l'adulte, l'enfant qui lui donne la main, son ballon. */
const NOUNOU: DefPicto = {
	traits: [cercle(30, 26, 11), buste(30, 26, 11, 18, 92), cercle(70, 52, 8), buste(70, 52, 8, 12, 92), 'M 46 70 C 52 73 57 73 61 70'],
	accents: ['M 79 68 L 86 34'],
	pleins: [cercle(87, 24, 9)],
};

/** « calquées » : le mètre ruban (le ruban sort dans la scène). */
const BOITIER_METRE: DefPicto = {traits: [cercle(30, 50, 24), cercle(30, 50, 7)]};

// ---- Petits composants -------------------------------------------------------------------------------------------

/** Mètre ruban : le boîtier se dessine, le ruban sort d'un coup de ressort puis respire. */
const Metre: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sortie = ressort(frame, quand + 12, fps, 120, 12);
	const souffle = frame > quand + 30 ? 2.5 * Math.sin(((frame - quand - 30) / fps) * Math.PI * 1.2) : 0;
	const longueur = Math.max(0, 44 * sortie + souffle);
	const x0 = 52;
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={BOITIER_METRE} quand={quand} taille={taille} />
			{frame >= quand + 12 ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<rect x={x0 - 2} y={62} width={longueur + 2} height={12} rx={2} fill="#fff" stroke={C.ardoise} strokeWidth={3.5} />
					{Array.from({length: 6}, (_, i) => {
						const x = x0 + 6 + i * 7;
						return x < x0 + longueur - 2 ? <line key={i} x1={x} y1={62} x2={x} y2={i % 2 ? 66 : 69} stroke={C.orange} strokeWidth={2.5} strokeLinecap="round" /> : null;
					})}
					<line x1={x0 + longueur} y1={57} x2={x0 + longueur} y2={78} stroke={C.ardoise} strokeWidth={4.5} strokeLinecap="round" />
				</svg>
			) : null}
		</div>
	);
};

/** Croix orange qui se trace en deux coups (« ne vont pas », « Non »). */
const Croix: React.FC<{quand: number; taille: number; epaisseur?: number}> = ({quand, taille, epaisseur = 10}) => {
	const frame = useCurrentFrame();
	const a = avance(frame, quand, quand + 7, Easing.out(Easing.cubic));
	const b = avance(frame, quand + 5, quand + 12, Easing.out(Easing.cubic));
	if (frame < quand) {
		return null;
	}
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible'}}>
			<line x1={18} y1={18} x2={18 + 64 * a} y2={18 + 64 * a} stroke={C.orange} strokeWidth={epaisseur} strokeLinecap="round" />
			{b > 0 ? <line x1={82} y1={18} x2={82 - 64 * b} y2={18 + 64 * b} stroke={C.orange} strokeWidth={epaisseur} strokeLinecap="round" /> : null}
		</svg>
	);
};

/** Coche orange dans une pastille blanche (« c'est d'aider les familles »). */
const Coche: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 260, 11);
	const t = avance(frame, quand + 4, quand + 14);
	if (frame < quand) {
		return null;
	}
	return (
		<div style={{width: taille, height: taille, borderRadius: taille / 2, background: C.orange, transform: `scale(${s})`, boxShadow: '0 8px 20px rgba(246,116,43,.35)'}}>
			<svg viewBox="0 0 100 100" width={taille} height={taille}>
				<path d="M 28 52 L 44 67 L 74 35" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
			</svg>
		</div>
	);
};

/** L'étiquette du sujet, posée au-dessus du titre dès l'image 0 (comme « La question » de l'exemple). */
const Sujet: React.FC<{texte: string}> = ({texte}) => (
	<div style={{position: 'absolute', left: MARGE, top: 92, background: C.ardoise, color: '#fff', borderRadius: 12, padding: '10px 24px', font: `600 34px/1.2 ${POPPINS}`}}>{texte}</div>
);

// ---- 1. Des plateformes faites pour tout le monde (titre dès l'image 0) --------------------------------------------
const GRILLE = {x0: 72, dx: 140, y0: 84, dy: 104, taille: 92};
const placeGrille = (k: number) => ({x: GRILLE.x0 + (k % 6) * GRILLE.dx, y: GRILLE.y0 + Math.floor(k / 6) * GRILLE.dy});

const SceneOuverture: Scene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qSol = at('des solutions');
	const qRecr = at('sur le recrutement');
	const qPlat = at('Mais ces plateformes-là');
	const qMonde = at('pour tout le monde');
	const qSect = at('tous les secteurs');
	const qAider = at('Elles ne vont pas');
	const qPas = at('pas vous aider') + 3;
	const qMeilleur = at('votre meilleur');
	const qAux = at('meilleur auxiliaire de vie@+0.2');
	const lMeilleur = doux(frame, qMeilleur, fps, 10);
	const lAux = doux(frame, qAux, fps, 10);
	// la recherche « Recrutement » se tape lettre à lettre
	const mot = 'Recrutement';
	const lettres = Math.floor(borne((frame - qRecr) / 1.6, 0, mot.length));
	const curseur = frame >= qSol && Math.floor(frame / 8) % 2 === 0;
	// la loupe orange parcourt la grille sans s'arrêter
	const tLoupe = Math.max(0, frame - qPlat) / fps;
	const entreeLoupe = ressort(frame, qPlat, fps, 160, 13);
	const lx = 380 + 330 * Math.sin(tLoupe * 1.15);
	const ly = 165 + 45 * Math.sin(tLoupe * 2.3 + 0.6);
	const sousTitreSecteurs = doux(frame, qSect + 6, fps, 14);
	return (
		<>
			<Sujet texte="Le recrutement" />
			<Titre texte="Des plateformes faites|pour *tout le monde*." debut={0} instant taille={72} haut={180} />
			<Carte quand={qSol} x={72} y={372} largeur={936} hauteur={350} clic>
				{/* barre de la fenêtre : trois points et un champ de recherche (un schéma, aucune vraie plateforme) */}
				<div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 70, borderBottom: `2px solid ${C.ligne}`}} />
				{[0, 1, 2].map((i) => (
					<div key={i} style={{position: 'absolute', left: 26 + i * 26, top: 27, width: 16, height: 16, borderRadius: 8, background: C.ligne}} />
				))}
				<div style={{position: 'absolute', left: 120, top: 12, width: 470, height: 46, borderRadius: 23, border: `2px solid ${C.ligne}`, background: C.fond}}>
					<svg viewBox="0 0 100 100" width={30} height={30} style={{position: 'absolute', left: 14, top: 8}}>
						<path d={cercle(42, 42, 26)} fill="none" stroke={C.gris} strokeWidth={10} />
						<path d="M 62 62 L 86 86" stroke={C.gris} strokeWidth={10} strokeLinecap="round" />
					</svg>
					<div style={{position: 'absolute', left: 56, top: 7, font: `500 26px/1.2 ${INTER}`, color: C.ardoise, whiteSpace: 'nowrap'}}>
						{mot.slice(0, lettres)}
						<span style={{opacity: curseur ? 1 : 0, color: C.gris}}>|</span>
					</div>
				</div>
				{/* « faites pour tout le monde » : n'importe qui remplit la grille */}
				{Array.from({length: 12}, (_, k) => {
					const {x, y} = placeGrille(k);
					const q = qMonde + k * 2;
					const s = ressort(frame, q, fps, 240, 12);
					const acc = ACCESSOIRES[k];
					return frame >= q ? (
						<div key={k} style={{position: 'absolute', left: x, top: y, width: GRILLE.taille, height: GRILLE.taille, transform: `scale(${s})`}}>
							<Picto def={PERSONNE} quand={q} taille={GRILLE.taille} duree={8} epaisseur={5} couleur={C.grisClair} />
							{acc ? (
								<div style={{position: 'absolute', inset: 0}}>
									<Picto def={acc} quand={qSect + k * 2} taille={GRILLE.taille} duree={8} epaisseur={5} />
								</div>
							) : null}
						</div>
					) : null;
				})}
				<div style={{position: 'absolute', left: 0, right: 0, top: 296, textAlign: 'center', ...petit, color: C.ardoise, opacity: sousTitreSecteurs, transform: `translateY(${(1 - sousTitreSecteurs) * 12}px)`}}>
					Tous les secteurs d'activité
				</div>
				{/* la loupe qui cherche */}
				{frame >= qPlat ? (
					<svg viewBox="0 0 100 100" width={110} height={110} style={{position: 'absolute', left: lx - 40, top: ly - 40, transform: `scale(${entreeLoupe})`, overflow: 'visible'}}>
						<path d={cercle(40, 40, 28)} fill="rgba(246,116,43,0.08)" stroke={C.orange} strokeWidth={7} />
						<path d="M 61 61 L 88 88" stroke={C.orange} strokeWidth={9} strokeLinecap="round" />
					</svg>
				) : null}
			</Carte>
			<Carte quand={qAider} x={72} y={742} largeur={936} hauteur={160}>
				<div style={{position: 'absolute', left: 24, top: 14}}>
					<Picto def={AUXILIAIRE} quand={qAider + 4} taille={132} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 16, ...petit, fontSize: 28, opacity: doux(frame, qAider + 2, fps, 12)}}>Ne vont pas vous aider à recruter</div>
				<div style={{position: 'absolute', left: 190, top: 56, ...etiquette, fontSize: 40}}>
					<span style={{opacity: lMeilleur, display: 'inline-block', transform: `translateY(${(1 - lMeilleur) * 12}px)`}}>Votre meilleur</span>
					<br />
					<span style={{color: C.orange, opacity: lAux, display: 'inline-block', transform: `translateY(${(1 - lAux) * 12}px)`}}>auxiliaire de vie</span>
				</div>
				<div style={{position: 'absolute', right: 30, top: 25}}>
					<Croix quand={qPas} taille={110} />
				</div>
			</Carte>
			{frame >= qPas ? <Clic quand={qPas} /> : null}
		</>
	);
};

// ---- 2. L'auxiliaire de vie qui serait commerciale ---------------------------------------------------------------
const SceneCommerciale: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qAux = at("le cas d'une auxiliaire");
	const qVa = at('va être');
	const qFinal = at('finalement');
	const qCom = at('commerciale');
	const lCom = doux(frame, qCom, fps, 8);
	const qNon = at("Non ce n'est pas");
	const qSon = at("Son travail c'est");
	const qFam = at('les familles');
	const fleche = avance(frame, qVa, qVa + 14, Easing.out(Easing.cubic));
	const eteint = avance(frame, qNon + 4, qNon + 14);
	const penche = ressort(frame, qNon + 2, fps, 200, 9);
	const battement = frame >= qFam ? 1 + 0.05 * Math.max(0, Math.sin(((frame - qFam) / fps) * Math.PI * 2.2)) : 1;
	return (
		<>
			{frame < qNon ? (
				<Titre texte="Le cas d'une|*auxiliaire de vie*." debut={debut} taille={76} />
			) : (
				<Titre texte="Ce n'est pas|*son travail*." debut={qNon} taille={76} />
			)}
			<Carte quand={qAux} x={72} y={300} largeur={420} hauteur={330}>
				<div style={{position: 'absolute', left: 105, top: 26, transform: `scale(${battement})`, transformOrigin: '50% 60%'}}>
					<Picto def={AUXILIAIRE} quand={qAux + 4} taille={210} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 252, textAlign: 'center', ...etiquette, fontSize: 40}}>Auxiliaire de vie</div>
				<div style={{position: 'absolute', right: 22, top: 22}}>
					<Coche quand={qFam} taille={72} />
				</div>
			</Carte>
			{frame >= qVa ? (
				<svg width={96} height={60} style={{position: 'absolute', left: 492, top: 435, overflow: 'visible'}}>
					<line x1={10} y1={30} x2={10 + 66 * fleche} y2={30} stroke={C.orange} strokeWidth={8} strokeLinecap="round" />
					{fleche > 0.85 ? <path d="M 62 14 L 80 30 L 62 46" fill="none" stroke={C.orange} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
				</svg>
			) : null}
			<Carte quand={qFinal} x={588} y={300} largeur={420} hauteur={330} clic>
				<div style={{position: 'absolute', inset: 0, opacity: 1 - 0.4 * eteint, transform: `rotate(${-4 * penche}deg)`}}>
					<div style={{position: 'absolute', left: 105, top: 26}}>
						<Picto def={COMMERCIALE} quand={qFinal + 1} taille={210} duree={9} />
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 252, textAlign: 'center', ...etiquette, fontSize: 40, opacity: lCom, transform: `translateY(${(1 - lCom) * 12}px)`}}>
						Commerciale
					</div>
				</div>
				<div style={{position: 'absolute', left: 115, top: 30}}>
					<Croix quand={qNon} taille={200} epaisseur={11} />
				</div>
			</Carte>
			{frame >= qNon ? <Clic quand={qNon} /> : null}
			<Carte quand={qSon} x={72} y={660} largeur={936} hauteur={240} clic>
				<div style={{position: 'absolute', left: 30, top: 25}}>
					<Picto def={FAMILLE} quand={qSon + 2} taille={190} />
				</div>
				<div style={{position: 'absolute', left: 260, top: 62, ...etiquette}}>
					Son travail, c'est
					<br />
					d'aider les <span style={{color: C.orange}}>familles</span>.
				</div>
			</Carte>
		</>
	);
};

// ---- 3. Calquées sur votre agence --------------------------------------------------------------------------------
const PETITS = Array.from({length: 8}, (_, k) => ({x: 47 + (k % 4) * 92, y: 30 + Math.floor(k / 4) * 84}));

const SceneCalquees: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qCalq = at('calquées');
	const qPour = at('pour recruter des assistantes');
	const qPeu = at('peu importe');
	const qAgence = at('votre agence');
	const metiers: [number, DefPicto, React.ReactNode][] = [
		[at('des jardiniers'), JARDINIER, 'Jardiniers'],
		[at("des assistantes d'aide"), AIDE_DOMICILE, <>Assistantes d'aide<br />à domicile</>],
		[at('des nounous'), NOUNOU, 'Nounous'],
	];
	const ligne2 = doux(frame, qPour, fps, 12);
	return (
		<>
			<Titre texte="Calquées sur|*votre agence*." debut={debut} taille={76} />
			{/* la plateforme pour tout le monde, en gris */}
			<Carte quand={debut + 2} x={72} y={300} largeur={440} hauteur={250}>
				{PETITS.map((p, k) => (
					<div key={k} style={{position: 'absolute', left: p.x, top: p.y}}>
						<Picto def={PERSONNE} quand={debut + 4 + k * 2} taille={70} duree={8} epaisseur={5} couleur={C.grisClair} />
					</div>
				))}
				<div style={{position: 'absolute', left: 0, right: 0, top: 192, textAlign: 'center', ...etiquette, fontSize: 34, color: C.gris}}>Pour tout le monde</div>
			</Carte>
			{/* le recrutement calqué : le mètre ruban */}
			<Carte quand={qCalq} x={568} y={300} largeur={440} hauteur={250} clic style={{boxShadow: `inset 0 0 0 4px ${C.orange}, ${C.ombre}`}}>
				<div style={{position: 'absolute', left: 140, top: 4}}>
					<Metre quand={qCalq} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...etiquette, fontSize: 40, color: C.orange}}>Calquées</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 198, textAlign: 'center', ...etiquette, fontSize: 30, opacity: ligne2, transform: `translateY(${(1 - ligne2) * 12}px)`}}>
					pour recruter
				</div>
			</Carte>
			{/* ce que vous avez dans votre agence : la liste numérotée */}
			<Carte quand={qPeu} x={72} y={572} largeur={936} hauteur={330}>
				<div style={{position: 'absolute', left: 26, top: 14}}>
					<Picto def={AGENCE} quand={qAgence - 6} taille={70} />
				</div>
				<div style={{position: 'absolute', left: 112, top: 28, ...etiquette, fontSize: 36}}>
					Ce que vous avez dans <span style={{color: C.orange}}>votre agence</span>
				</div>
				{metiers.map(([q, def, texte], k) => {
					const x = [24, 292, 656][k];
					const l = [256, 352, 256][k];
					// « des nounous » tombe 0,6 s avant le plan de fin : le dessin part un peu plus tôt et plus vite
					const d = k === 2 ? q - 4 : q;
					return (
						<Carte key={k} quand={d} x={x} y={100} largeur={l} hauteur={210} clic style={{background: C.fond, boxShadow: 'none'}}>
							<Pastille n={k + 1} quand={d} taille={50} style={{position: 'absolute', left: 14, top: 14}} />
							<div style={{position: 'absolute', left: (l - 110) / 2, top: 12}}>
								<Picto def={def} quand={d} taille={110} duree={k === 2 ? 5 : 8} />
							</div>
							<div style={{position: 'absolute', left: 0, right: 0, top: k === 1 ? 128 : 146, textAlign: 'center', ...etiquette, fontSize: k === 1 ? 30 : 34, lineHeight: 1.15}}>{texte}</div>
						</Carte>
					);
				})}
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'recrutement-plateformes',
	chapitres: [
		{Scene: SceneOuverture},
		{debut: "C'est un peu comme", Scene: SceneCommerciale},
		{debut: 'Alors que nous', Scene: SceneCalquees},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
