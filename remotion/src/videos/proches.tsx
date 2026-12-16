// « Ce que diraient mes proches » : interview au studio, rush DJI 0011 de 247,0 à 323,5 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/proches/guide.json. Aucun chiffre à l'écran (seulement les pastilles de la liste 1, 2, 3).
// Textes à l'écran : les mots de Martin, et ceux des trois questions posées hors champ.
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, type DefPicto} from '../motion/Picto.tsx';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const grand: React.CSSProperties = {font: `700 64px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -1};
const etiquette: React.CSSProperties = {font: `600 42px/1.15 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 32px/1.25 ${INTER}`, color: C.gris};
const orange: React.CSSProperties = {color: C.orange};

// ---- pictogrammes dessinés d'après ses phrases (viewBox 100 x 100) ------------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « tes parents » : la maison de famille, deux adultes sous le toit. */
const PARENTS: DefPicto = {
	traits: ['M 8 44 L 50 12 L 92 44', cercle(33, 50, 9), buste(33, 50, 9, 14, 92), cercle(67, 50, 9), buste(67, 50, 9, 14, 92)],
};

/** « ta copine » : deux personnes côte à côte, un petit cœur entre elles. */
const COUPLE: DefPicto = {
	traits: [cercle(30, 50, 10), buste(30, 50, 10, 16, 94), cercle(70, 50, 10), buste(70, 50, 10, 16, 94)],
	pleins: ['M 50 31 C 43 26 40 21 42 17 C 44 13 48 13 50 17 C 52 13 56 13 58 17 C 60 21 57 26 50 31 Z'],
};

/** « tes potes » : trois amis, celui du milieu devant. */
const POTES: DefPicto = {
	traits: [cercle(18, 46, 8), buste(18, 46, 8, 13, 86), cercle(82, 46, 8), buste(82, 46, 8, 13, 86), cercle(50, 36, 10), buste(50, 36, 10, 16, 94)],
};

/** « beaucoup d'ambition » : la montagne, le drapeau au sommet. */
const MONTAGNE: DefPicto = {
	traits: ['M 6 88 L 36 40 L 50 60 L 64 44 L 94 88 Z', 'M 36 40 L 36 10'],
	accents: ['M 36 10 L 58 16 L 36 23'],
};

/** « qui va au fond de ses idées » : l'ampoule, une flèche qui descend jusqu'au fond. */
const AMPOULE: DefPicto = {
	traits: ['M 38 64 C 24 55 22 38 30 28 C 38 17 62 17 70 28 C 78 38 76 55 62 64 L 62 72 L 38 72 Z', 'M 40 80 L 60 80', 'M 44 88 L 56 88'],
	accents: ['M 50 2 L 50 58', 'M 42 50 L 50 58 L 58 50'],
};

// ---- petites pièces animées ---------------------------------------------------------------------------------------

/** Image de sortie du moment plein écran qui contient f (f lui-même s'il n'est dans aucun). */
const sortiePlein = (pleins: [number, number][], f: number) => {
	for (const [a, b] of pleins) {
		if (f >= a - 3 && f < b) {
			return b;
		}
	}
	return f;
};

/** Un texte qui arrive à l'image quand : monte de quelques pixels, passe du flou au net. */
const Apparait: React.FC<{quand: number; style?: React.CSSProperties; children: React.ReactNode}> = ({quand, style, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = doux(frame, quand, fps, 12);
	return (
		<div style={{position: 'absolute', opacity: s, transform: `translateY(${(1 - s) * 18}px)`, filter: s < 0.99 ? `blur(${(1 - s) * 6}px)` : undefined, ...style}}>
			{children}
		</div>
	);
};

/** Bulle orange « ? » qui respire, le temps que Martin réponde. */
const Bulle: React.FC<{quand: number; jusqua?: number; taille?: number; style?: React.CSSProperties}> = ({quand, jusqua = Infinity, taille = 100, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand || frame >= jusqua) {
		return null;
	}
	const s = ressort(frame, quand, fps, 240, 11);
	const souffle = 1 + 0.06 * Math.sin(((frame - quand) / fps) * Math.PI * 2.2);
	return (
		<div style={{position: 'absolute', width: taille, height: taille, transform: `scale(${s * souffle})`, transformOrigin: '30% 90%', ...style}}>
			<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0}}>
				<path d="M 50 8 C 26 8 8 24 8 46 C 8 60 15 71 27 78 L 22 94 L 42 83 C 45 84 47 84 50 84 C 74 84 92 68 92 46 C 92 24 74 8 50 8 Z" fill={C.orange} />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: taille * 0.1, textAlign: 'center', font: `700 ${taille * 0.5}px/1 ${POPPINS}`, color: '#fff'}}>?</div>
		</div>
	);
};

/** Pastille de la liste qui rebondit une fois à l'image rebond (« Mes parents. »). */
const PastilleRebond: React.FC<{n: number; quand: number; rebond?: number; style?: React.CSSProperties}> = ({n, quand, rebond = Infinity, style}) => {
	const frame = useCurrentFrame();
	const k = frame - rebond;
	const bosse = k >= 0 && k < 14 ? Math.sin((k / 14) * Math.PI) * 0.3 : 0;
	return (
		<div style={{position: 'absolute', transform: `scale(${1 + bosse})`, ...style}}>
			<Pastille n={n} quand={quand} />
		</div>
	);
};

// ---- 1. Les parents ------------------------------------------------------------------------------------------------

/** La question, puis la maison des parents et la bulle « ? ». */
const PhaseQuestion: React.FC = () => {
	const {at} = useTl();
	const q = at('tes parents');
	return (
		<>
			<Question de="Si je rentre" a="te décriraient" taille={58} />
			<Carte quand={q - 2} x={72} y={610} largeur={936} hauteur={282} clic>
				<div style={{position: 'absolute', left: 44, top: 24}}>
					<Picto def={PARENTS} quand={q + 2} taille={234} />
				</div>
				<Apparait quand={q + 4} style={{left: 330, top: 100, ...grand}}>
					Tes parents
				</Apparait>
				<Bulle quand={q + 14} taille={112} style={{left: 770, top: 74}} />
			</Carte>
		</>
	);
};

/** « Quelqu'un qui a beaucoup d'ambition. » : la carte qui reste jusqu'à la question suivante. */
const CarteAmbition: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const qBeaucoup = at('beaucoup');
	const qMot = at("d'ambition");
	const qDef = at("comme ça qu'ils");
	const qMes = at('Mes parents');
	const anneau = frame >= qDef ? Math.sin(borne((frame - qDef) / 30) * Math.PI) : 0;
	return (
		<>
			<Carte quand={quand} x={72} y={222} largeur={936} hauteur={200} clic>
				<PastilleRebond n={1} quand={quand} rebond={qMes} style={{left: 28, top: 72}} />
				<div style={{position: 'absolute', left: 100, top: 25}}>
					<Picto def={PARENTS} quand={quand + 2} taille={150} />
				</div>
				<Apparait quand={qBeaucoup} style={{left: 286, top: 30, ...grand}}>
					Beaucoup
				</Apparait>
				<Apparait quand={qMot} style={{left: 286, top: 102, ...grand, ...orange}}>
					d'ambition.
				</Apparait>
				<div style={{position: 'absolute', left: 752, top: 22}}>
					<Picto def={MONTAGNE} quand={qMot + 4} taille={156} />
				</div>
			</Carte>
			{anneau > 0 ? (
				<div style={{position: 'absolute', left: 66, top: 216, width: 948, height: 212, borderRadius: 32, border: `5px solid ${C.orange}`, opacity: anneau, transform: `scale(${1 + 0.012 * anneau})`}} />
			) : null}
		</>
	);
};

// Le chemin : sinueux (« s'est cherché pendant un moment »), puis droit (« aujourd'hui »), jusqu'au drapeau (« arriver à ses fins »).
const SINUEUX = 'M 50 392 C 90 312 150 432 190 352 C 230 272 140 242 200 192 C 260 142 300 302 345 282 C 385 264 405 257 430 255';
const LONGUEUR = getLength(SINUEUX);
const DROIT = {x0: 430, x1: 790, y: 255};

const CarteChemin: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qCherche = at("Qui s'est cherché");
	const qAujourdhui = at("aujourd'hui");
	const qVaut = at("sait ce qu'il vaut");
	const qMoyens = at('les moyens');
	const qFins = at('arriver à ses fins');
	const pSinueux = avance(frame, qCherche + 4, Math.max(qAujourdhui, qCherche + 30), Easing.inOut(Easing.quad));
	const pDroit = avance(frame, qAujourdhui, qAujourdhui + 14);
	const pCourse = avance(frame, qMoyens, Math.max(qFins + 6, qMoyens + 20), Easing.inOut(Easing.cubic));
	const pointSinueux = getPointAtLength(SINUEUX, Math.max(0.01, pSinueux * LONGUEUR)) ?? {x: 50, y: 392};
	const point = pCourse > 0 ? {x: DROIT.x0 + (DROIT.x1 - DROIT.x0) * pCourse, y: DROIT.y} : pointSinueux;
	const sinueux = evolvePath(pSinueux, SINUEUX);
	const drapeau = ressort(frame, qFins, fps, 260, 10);
	const pas = frame >= qCherche ? Math.sin((frame - qCherche) / 3) * 2.5 * (pCourse > 0 && pCourse < 1 ? 0 : 1) : 0;
	return (
		<Carte quand={qCherche - 2} x={72} y={442} largeur={936} hauteur={458} clic>
			<Apparait quand={qCherche} style={{left: 30, top: 24, ...etiquette}}>
				S'est cherché pendant un moment
			</Apparait>
			<svg width={936} height={458} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={SINUEUX} fill="none" stroke={C.grisClair} strokeWidth={6} strokeLinecap="round" strokeDasharray={sinueux.strokeDasharray} strokeDashoffset={sinueux.strokeDashoffset} />
				{pDroit > 0 ? (
					<line x1={DROIT.x0} y1={DROIT.y} x2={DROIT.x0 + (DROIT.x1 + 10 - DROIT.x0) * pDroit} y2={DROIT.y} stroke={C.ardoise} strokeWidth={7} strokeLinecap="round" />
				) : null}
				{pCourse > 0 ? <line x1={DROIT.x0} y1={DROIT.y} x2={point.x} y2={DROIT.y} stroke={C.orange} strokeWidth={9} strokeLinecap="round" /> : null}
				{frame >= qFins ? (
					<g style={{transformOrigin: `${DROIT.x1 + 10}px ${DROIT.y}px`, transform: `scale(${drapeau})`}}>
						<line x1={DROIT.x1 + 10} y1={DROIT.y} x2={DROIT.x1 + 10} y2={DROIT.y - 118} stroke={C.ardoise} strokeWidth={6} strokeLinecap="round" />
						<path d={`M ${DROIT.x1 + 13} ${DROIT.y - 118} L ${DROIT.x1 + 70} ${DROIT.y - 100} L ${DROIT.x1 + 13} ${DROIT.y - 82} Z`} fill={C.orange} />
					</g>
				) : null}
				{pSinueux > 0 ? (
					<circle cx={point.x} cy={point.y + pas} r={17} fill={C.orange} stroke="#fff" strokeWidth={5} style={{filter: 'drop-shadow(0 4px 8px rgba(246,116,43,.35))'}} />
				) : null}
			</svg>
			<Apparait quand={qAujourdhui} style={{left: 440, top: 290, ...petit}}>
				Aujourd'hui,
			</Apparait>
			<Apparait quand={qVaut} style={{left: 440, top: 330, ...etiquette}}>
				sait ce qu'il vaut.
			</Apparait>
			<Apparait quand={qFins} style={{left: 440, top: 388, ...etiquette}}>
				Arriver à ses fins
			</Apparait>
			{frame >= qFins ? <Clic quand={qFins} /> : null}
		</Carte>
	);
};

/** « tous les moyens de mon côté » : la balance penche du côté où tombent les poids orange. */
const Balance: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const O = {x: 115, y: 40};
	const chutes = [quand + 8, quand + 14, quand + 20];
	const poses = chutes.map((c) => c + 8);
	const theta = poses.reduce((acc, p) => acc - 4.5 * ressort(frame, p, fps, 120, 7), 0);
	const rot = (px: number, py: number) => {
		const a = (theta * Math.PI) / 180;
		return {x: O.x + (px - O.x) * Math.cos(a) - (py - O.y) * Math.sin(a), y: O.y + (px - O.x) * Math.sin(a) + (py - O.y) * Math.cos(a)};
	};
	const L = rot(25, 40);
	const R = rot(205, 40);
	const pied = evolvePath(avance(frame, quand, quand + 12), 'M 115 40 L 115 190 M 70 192 L 160 192');
	const plateau = (P: {x: number; y: number}) => (
		<>
			<line x1={P.x} y1={P.y} x2={P.x - 30} y2={P.y + 58} stroke={C.ardoise} strokeWidth={3} />
			<line x1={P.x} y1={P.y} x2={P.x + 30} y2={P.y + 58} stroke={C.ardoise} strokeWidth={3} />
			<path d={`M ${P.x - 36} ${P.y + 58} Q ${P.x} ${P.y + 86} ${P.x + 36} ${P.y + 58} Z`} fill="#fff" stroke={C.ardoise} strokeWidth={5} strokeLinejoin="round" />
		</>
	);
	const places = [
		{dx: -13, dy: 50},
		{dx: 13, dy: 50},
		{dx: 0, dy: 29},
	];
	if (frame < quand) {
		return null;
	}
	const apparition = doux(frame, quand, fps, 10);
	return (
		<svg viewBox="0 0 230 210" width={230} height={210} style={{overflow: 'visible', opacity: apparition}}>
			<path d="M 115 40 L 115 190 M 70 192 L 160 192" fill="none" stroke={C.ardoise} strokeWidth={6} strokeLinecap="round" strokeDasharray={pied.strokeDasharray} strokeDashoffset={pied.strokeDashoffset} />
			<line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.ardoise} strokeWidth={7} strokeLinecap="round" />
			<circle cx={O.x} cy={O.y} r={8} fill={C.ardoise} />
			{plateau(L)}
			{plateau(R)}
			{chutes.map((c, k) => {
				if (frame < c) {
					return null;
				}
				const chute = avance(frame, c, c + 8, Easing.in(Easing.quad));
				const x = L.x + places[k].dx - 11;
				const y = L.y + places[k].dy - 120 * (1 - chute);
				return <rect key={k} x={x} y={y} width={22} height={21} rx={4} fill={C.orange} opacity={borne(chute * 3)} />;
			})}
		</svg>
	);
};

/** Le rond orange coché (« pour que ça se passe bien »). */
const Badge: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 260, 10);
	const coche = evolvePath(avance(frame, quand + 5, quand + 15), 'M 30 52 L 44 66 L 72 36');
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible', transform: `scale(${s})`}}>
			<circle cx={50} cy={50} r={46} fill={C.orange} />
			<path d="M 30 52 L 44 66 L 72 36" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={coche.strokeDasharray} strokeDashoffset={coche.strokeDashoffset} />
		</svg>
	);
};

/** Une case qui se coche (« jamais eu trop d'échecs »). */
const Case: React.FC<{quand: number; coche: number}> = ({quand, coche}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 220, 12);
	const p = evolvePath(avance(frame, coche, coche + 8), 'M 24 52 L 42 70 L 76 32');
	return (
		<svg viewBox="0 0 100 100" width={84} height={84} style={{transform: `scale(${s})`, overflow: 'visible'}}>
			<rect x={6} y={6} width={88} height={88} rx={20} fill="#fff" stroke={C.ardoise} strokeWidth={5} />
			{frame >= coche ? <path d="M 24 52 L 42 70 L 76 32" fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p.strokeDasharray} strokeDashoffset={p.strokeDashoffset} /> : null}
		</svg>
	);
};

const CarteEchecs: React.FC<{debut: number}> = ({debut}) => {
	const {at} = useTl();
	const quand = Math.max(debut, at("Je n'ai jamais") - 3);
	const qEchecs = at("d'échecs");
	const qTous = at('tous les moyens');
	const qBien = at('ça se passe bien');
	return (
		<Carte quand={quand} x={72} y={442} largeur={936} hauteur={458} clic>
			<Apparait quand={quand} style={{left: 30, top: 26, ...grand, fontSize: 56}}>
				Jamais eu trop <span style={orange}>d'échecs</span>
			</Apparait>
			{[0, 1, 2, 3].map((k) => (
				<div key={k} style={{position: 'absolute', left: 30 + k * 108, top: 112}}>
					<Case quand={quand + 4 + k * 2} coche={qEchecs + 2 + k * 5} />
				</div>
			))}
			<div style={{position: 'absolute', left: 30, right: 30, top: 222, height: 3, background: C.ligne}} />
			<div style={{position: 'absolute', left: 50, top: 236}}>
				<Balance quand={qTous} />
			</div>
			<Apparait quand={qTous + 2} style={{left: 310, top: 270, ...etiquette, fontSize: 46}}>
				Tous les moyens
				<br />
				de mon côté
			</Apparait>
			<div style={{position: 'absolute', left: 774, top: 262}}>
				<Badge quand={qBien} taille={124} />
			</div>
			{qBien > 0 ? <Clic quand={qBien} /> : null}
		</Carte>
	);
};

const SceneParents: Scene = () => {
	const frame = useCurrentFrame();
	const {at, tl} = useTl();
	const phaseReponse = sortiePlein(tl.pleins, at('Un petit con'));
	const phaseEchecs = sortiePlein(tl.pleins, at("J'ai toujours"));
	if (frame < phaseReponse) {
		return <PhaseQuestion />;
	}
	return (
		<>
			<Titre texte="Mes *parents*." debut={phaseReponse} />
			<CarteAmbition quand={phaseReponse} />
			{frame < phaseEchecs ? <CarteChemin /> : <CarteEchecs debut={phaseEchecs} />}
		</>
	);
};

// ---- 2. La copine ----------------------------------------------------------------------------------------------------

/** Le tampon « C'est tout. » qui tombe sur la carte. */
const Tampon: React.FC<{quand: number; style?: React.CSSProperties}> = ({quand, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 320, 14);
	return (
		<div
			style={{
				position: 'absolute',
				border: `5px solid ${C.orange}`,
				borderRadius: 14,
				padding: '4px 18px',
				font: `700 40px/1.2 ${POPPINS}`,
				color: C.orange,
				opacity: borne(s * 1.4),
				transform: `rotate(-7deg) scale(${1.6 - 0.6 * s})`,
				...style,
			}}
		>
			C'est tout.
		</div>
	);
};

const SceneCopine: Scene = () => {
	const {at, tl} = useTl();
	const qCopine = at('ta copine');
	const qTetu = sortiePlein(tl.pleins, at("Quelqu'un de très"));
	const qTout = at("C'est tout#1");
	return (
		<>
			<Question de="Et si c'était" a="de toi comment" taille={58} />
			<Carte quand={qCopine - 2} x={72} y={500} largeur={936} hauteur={400} clic>
				<Pastille n={2} quand={qCopine} style={{position: 'absolute', left: 28, top: 28}} />
				<div style={{position: 'absolute', left: 34, top: 112}}>
					<Picto def={COUPLE} quand={qCopine + 2} taille={230} />
				</div>
				<Apparait quand={qCopine + 2} style={{left: 300, top: 34, ...petit, fontSize: 36}}>
					Ta copine
				</Apparait>
				<Bulle quand={qCopine + 14} jusqua={qTetu} taille={124} style={{left: 300, top: 104}} />
				<Apparait quand={qTetu} style={{left: 300, top: 92, ...grand, fontSize: 88}}>
					Très <span style={orange}>têtu</span>,
				</Apparait>
				<Apparait quand={qTetu + 5} style={{left: 300, top: 210, ...petit, fontSize: 38, color: C.ardoise}}>
					mais qui va au fond
					<br />
					de ses idées.
				</Apparait>
				<div style={{position: 'absolute', left: 772, top: 196}}>
					<Picto def={AMPOULE} quand={qTetu + 6} taille={132} />
				</div>
				<Tampon quand={qTout} style={{left: 300, top: 318}} />
			</Carte>
			<Clic quand={qTout} />
		</>
	);
};

// ---- 3. Les potes, et les trois cartes ------------------------------------------------------------------------------

/** Petits traits orange qui brillent autour de « Inspirant ». */
const Eclat: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 220, 10);
	const rayons = ['M 50 22 L 50 6', 'M 70 30 L 82 18', 'M 78 50 L 94 50', 'M 30 30 L 18 18', 'M 22 50 L 6 50'];
	return (
		<svg viewBox="0 0 100 100" width={90} height={90} style={{overflow: 'visible', transform: `scale(${s})`}}>
			{rayons.map((d, k) => (
				<path key={k} d={d} stroke={C.orange} strokeWidth={6} strokeLinecap="round" opacity={0.55 + 0.45 * Math.abs(Math.sin((frame - quand + k * 4) / 6))} />
			))}
		</svg>
	);
};

/** Petite étiquette à bord orange qui arrive par un ressort (ses mots : « confiance », « parler »). */
const Etiquette: React.FC<{quand: number; style?: React.CSSProperties; children: React.ReactNode}> = ({quand, style, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 240, 12);
	return (
		<div
			style={{
				position: 'absolute',
				border: `4px solid ${C.orange}`,
				borderRadius: 999,
				padding: '4px 20px',
				background: '#fff',
				font: `600 30px/1.2 ${POPPINS}`,
				color: C.ardoise,
				opacity: borne(s * 1.6),
				transform: `translateX(${(1 - s) * 40}px) scale(${0.85 + 0.15 * s})`,
				...style,
			}}
		>
			{children}
		</div>
	);
};

const Recap: React.FC<{n: number; quand: number; y: number; def: DefPicto; qui: string; children?: React.ReactNode}> = ({n, quand, y, def, qui, children}) => (
	<Carte quand={quand} x={72} y={y} largeur={936} hauteur={158}>
		<Pastille n={n} quand={quand} style={{position: 'absolute', left: 28, top: 51}} />
		<div style={{position: 'absolute', left: 100, top: 20}}>
			<Picto def={def} quand={quand + 2} taille={118} duree={10} />
		</div>
		<div style={{position: 'absolute', left: 250, top: 22, ...petit, fontSize: 30}}>{qui}</div>
		{children}
	</Carte>
);

const ScenePotes: Scene = ({debut}) => {
	const {at} = useTl();
	const qPotes = Math.max(at('tes potes'), debut + 12);
	const qInspirant = at("d'inspirant");
	const qConfiance = at('faire confiance');
	const qParler = at('de parler');
	const mot: React.CSSProperties = {...grand, fontSize: 58};
	return (
		<>
			<Question de="Et tes potes" a="quoi de toi" taille={60} />
			<Recap n={1} quand={debut + 2} y={372} def={PARENTS} qui="Tes parents">
				<div style={{position: 'absolute', left: 250, top: 62, ...mot}}>
					Beaucoup d'<span style={orange}>ambition</span>
				</div>
			</Recap>
			<Recap n={2} quand={debut + 7} y={544} def={COUPLE} qui="Ta copine">
				<div style={{position: 'absolute', left: 250, top: 62, ...mot}}>
					Très <span style={orange}>têtu</span>
				</div>
			</Recap>
			<Recap n={3} quand={qPotes} y={716} def={POTES} qui="Tes potes">
				<Bulle quand={qPotes + 8} jusqua={qInspirant} taille={84} style={{left: 250, top: 58}} />
				<Apparait quand={qInspirant} style={{left: 250, top: 62, ...mot, ...orange}}>
					Inspirant
				</Apparait>
				<div style={{position: 'absolute', left: 540, top: 30}}>
					<Eclat quand={qInspirant + 3} />
				</div>
				<Etiquette quand={qConfiance} style={{left: 676, top: 22}}>
					Confiance
				</Etiquette>
				<Etiquette quand={qParler} style={{left: 676, top: 86}}>
					Parler
				</Etiquette>
			</Recap>
			<Clic quand={qInspirant} />
			<Clic quand={qParler} />
		</>
	);
};

export const video: Video = {
	id: 'proches',
	chapitres: [
		{Scene: SceneParents},
		{debut: "Et si c'était ta copine", Scene: SceneCopine},
		{debut: 'Et tes potes', Scene: ScenePotes},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
