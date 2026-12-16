// « 5 solutions d'IA pour l'aide à domicile » : interview au studio, rush DJI 0010 de 535,5 à 575,0 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/cinq-solutions/guide.json. Seul chiffre à l'écran : 5 (dit dans la question), et les
// pastilles de la liste. Les cinq éléments s'écrivent en haut quand il les dit ; le plan de fin est tenu (Martin écoute).
import {evolvePath} from '@remotion/paths';
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Pastille} from '../motion/Carte.tsx';
import {Picto, cercle, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};

/** Un trait qui se dessine (dans un svg 100 x 100), comme ceux de Picto ; plein facultatif (blanc pour cacher ce qui est derrière). */
const Trait: React.FC<{d: string; debut: number; duree?: number; couleur?: string; epaisseur?: number; plein?: string}> = ({
	d,
	debut,
	duree = 12,
	couleur = C.ardoise,
	epaisseur = 4.5,
	plein,
}) => {
	const frame = useCurrentFrame();
	const p = avance(frame, debut, debut + duree);
	if (p <= 0) {
		return null;
	}
	const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
	return (
		<>
			{plein ? <path d={d} fill={plein} opacity={borne(p * 3)} /> : null}
			<path d={d} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
		</>
	);
};

// ---- les pictogrammes, d'après sa phrase (viewBox 100 x 100) ------------------------------------------------------

/** « la centralisation » : trois feuilles éparses qui rentrent dans un seul dossier. */
const DOSSIER_FOND = 'M 12 86 L 12 40 Q 12 36 16 36 L 34 36 L 40 43 L 84 43 Q 88 43 88 47 L 88 86';
const DOSSIER_FACE = 'M 6 56 L 94 56 L 88 90 L 12 90 Z';
const Centralisation: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const feuilles: [number, number, number, number][] = [
		[0, 2, 24, 30],
		[41, -4, 41, 26],
		[82, 2, 58, 30],
	];
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible'}}>
			<Trait d={DOSSIER_FOND} debut={quand} />
			{feuilles.map(([x, y, xf, yf], i) => {
				const q = quand + 3 + i * 3;
				if (frame < q) {
					return null;
				}
				const s = ressort(frame, q, fps, 260, 12);
				const r = avance(frame, quand + 18 + i * 4, quand + 32 + i * 4);
				const tx = x + (xf - x) * r;
				const ty = y + (yf - y) * r;
				return (
					<g key={i} transform={`translate(${tx} ${ty}) scale(${s})`}>
						<rect x={0} y={0} width={18} height={24} rx={3} fill="#fff" stroke={C.ardoise} strokeWidth={3.5} />
						<path d="M 5 9 L 13 9 M 5 15 L 13 15" stroke={C.orange} strokeWidth={3} strokeLinecap="round" />
					</g>
				);
			})}
			<Trait d={DOSSIER_FACE} debut={quand + 8} plein="#fff" />
		</svg>
	);
};

/** « le recrutement » : un CV (photo, lignes), puis la pastille orange du candidat retenu. */
const CV: DefPicto = {
	traits: [rectArrondi(20, 8, 56, 84, 7), cercle(38, 30, 8), 'M 26 50 C 26 41 50 41 50 50', 'M 56 26 L 68 26', 'M 56 35 L 66 35', 'M 28 62 L 68 62', 'M 28 73 L 58 73'],
};
const Recrutement: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const q = quand + 24;
	const s = ressort(frame, q, fps, 280, 11);
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={CV} quand={quand} taille={taille} />
			{frame >= q ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<g style={{transformOrigin: '78px 80px', transform: `scale(${s})`}}>
						<circle cx={78} cy={80} r={14} fill={C.orange} />
						<path d="M 71 80 L 76 85 L 85 75" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
					</g>
				</svg>
			) : null}
		</div>
	);
};

/** « la planification » : la grille de la semaine, dont les cases se remplissent une à une. */
const GRILLE: DefPicto = {
	traits: [rectArrondi(8, 16, 84, 74, 8), 'M 30 9 L 30 23', 'M 70 9 L 70 23', 'M 8 34 L 92 34', 'M 36 34 L 36 90', 'M 64 34 L 64 90', 'M 8 52 L 92 52', 'M 8 71 L 92 71'],
};
const CASES: [number, number][] = [
	[0, 0],
	[1, 1],
	[2, 0],
	[0, 2],
	[2, 2],
	[1, 0],
];
const Planification: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cols = [8, 36, 64];
	const lignes = [34, 52, 71];
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={GRILLE} quand={quand} taille={taille} duree={10} />
			<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{CASES.map(([c, l], i) => {
					const q = quand + 16 + i * 4;
					if (frame < q) {
						return null;
					}
					const s = ressort(frame, q, fps, 300, 12);
					const x = cols[c] + 4;
					const y = lignes[l] + 4;
					const w = (c === 2 ? 92 : cols[c + 1]) - cols[c] - 8;
					const h = (l === 2 ? 90 : lignes[l + 1]) - lignes[l] - 8;
					return (
						<rect
							key={i}
							x={x}
							y={y}
							width={w}
							height={h}
							rx={3}
							fill={C.orange}
							opacity={0.9}
							style={{transformOrigin: `${x + w / 2}px ${y + h / 2}px`, transform: `scale(${s})`}}
						/>
					);
				})}
			</svg>
		</div>
	);
};

/** « l'IA vocale » : le téléphone et la bulle d'une voix qui parle (barres orange qui bougent). */
const TEL_BULLE: DefPicto = {
	traits: [rectArrondi(10, 14, 36, 74, 7), 'M 22 23 L 34 23', cercle(28, 79, 2.5), rectArrondi(54, 14, 42, 36, 9), 'M 62 50 L 57 61 L 72 50'],
};
const IaVocale: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const q = quand + 14;
	const k = frame - q;
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={TEL_BULLE} quand={quand} taille={taille} duree={10} />
			{k >= 0 ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{[63, 69, 75, 81, 87].map((x, i) => {
						const h = (2 + 8 * Math.abs(Math.sin(k / 3.2 + i * 1.3))) * borne(k / 6);
						return <line key={i} x1={x} y1={32 - h} x2={x} y2={32 + h} stroke={C.orange} strokeWidth={4} strokeLinecap="round" />;
					})}
				</svg>
			) : null}
		</div>
	);
};

/** « l'évaluation des besoins pour faire les PPA » : la fiche d'évaluation sur sa planchette, les besoins cochés un à un. */
const EVALUATION: DefPicto = {
	traits: [
		rectArrondi(16, 12, 68, 82, 7),
		rectArrondi(36, 5, 28, 14, 4),
		rectArrondi(26, 30, 12, 12, 2),
		'M 46 36 L 72 36',
		rectArrondi(26, 52, 12, 12, 2),
		'M 46 58 L 72 58',
		rectArrondi(26, 74, 12, 12, 2),
		'M 46 80 L 66 80',
	],
	accents: ['M 28 36 L 31.5 40 L 37 32', 'M 28 58 L 31.5 62 L 37 54', 'M 28 80 L 31.5 84 L 37 76'],
};

// ---- 1. La question (titre dès l'image 0) -------------------------------------------------------------------------
const COCHE = 'M 30 52 L 45 67 L 72 36';
const SceneQuestion: Scene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q5 = at('5 exemples');
	const qEx = at('exemples');
	const qExistent = at('qui existent');
	const cinq = ressort(frame, q5, fps, 240, 10);
	return (
		<>
			<Question de="Et c'est quoi" a="qui existent" taille={70} />
			<Carte quand={q5 - 2} x={72} y={610} largeur={936} hauteur={240} clic>
				<div
					style={{
						position: 'absolute',
						left: 34,
						top: 16,
						width: 150,
						textAlign: 'center',
						font: `700 190px/1 ${POPPINS}`,
						color: C.orange,
						transform: `scale(${cinq})`,
					}}
				>
					5
				</div>
				{[0, 1, 2, 3, 4].map((i) => {
					const q = qEx + i * 3;
					const s = ressort(frame, q, fps, 260, 12);
					if (frame < q) {
						return null;
					}
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: 214 + i * 140,
								top: 45,
								width: 124,
								height: 150,
								borderRadius: 18,
								border: `3px dashed ${C.grisClair}`,
								background: '#F8FAFC',
								opacity: borne(s * 1.6),
								transform: `translateY(${(1 - s) * 30}px)`,
							}}
						>
							<svg viewBox="0 0 100 100" width={118} height={118} style={{position: 'absolute', left: 0, top: 13, overflow: 'visible'}}>
								<Trait d={COCHE} debut={qExistent + 2 + i * 2} duree={7} couleur={C.orange} epaisseur={7} />
							</svg>
						</div>
					);
				})}
			</Carte>
		</>
	);
};

// ---- 2. La liste : 5 places, remplies quand il les dit -----------------------------------------------------------
const RANG = {y0: 222, pas: 138, h: 124};

/** Place vide numérotée (tirets), posée au début de la liste. Avec des points qui attendent tant qu'elle reste vide. */
const Place: React.FC<{n: number; quand: number; attente?: boolean}> = ({n, quand, attente}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 220, 14);
	if (frame < quand) {
		return null;
	}
	const y = RANG.y0 + (n - 1) * RANG.pas;
	return (
		<div
			style={{
				position: 'absolute',
				left: 72,
				top: y,
				width: 936,
				height: RANG.h,
				borderRadius: 28,
				border: `3px dashed ${C.ligne}`,
				boxSizing: 'border-box',
				opacity: borne(s * 1.6),
				transform: `translateX(${(1 - s) * 50}px)`,
			}}
		>
			<div
				style={{
					position: 'absolute',
					left: 25,
					top: 31,
					width: 56,
					height: 56,
					borderRadius: 28,
					border: `3px solid ${C.grisClair}`,
					boxSizing: 'border-box',
					color: C.grisClair,
					font: `700 29px/50px ${POPPINS}`,
					textAlign: 'center',
				}}
			>
				{n}
			</div>
			{attente ? (
				<div style={{position: 'absolute', left: 232, top: 52, display: 'flex', gap: 14}}>
					{[0, 1, 2].map((i) => (
						<div
							key={i}
							style={{
								width: 16,
								height: 16,
								borderRadius: 8,
								background: C.grisClair,
								opacity: 0.3 + 0.7 * Math.abs(Math.sin((frame - quand) / 9 - i * 0.7)),
							}}
						/>
					))}
				</div>
			) : null}
		</div>
	);
};

const Ligne: React.FC<{n: number; quand: number; texte: string; picto: React.ReactNode; sous?: {texte: string; quand: number}}> = ({
	n,
	quand,
	texte,
	picto,
	sous,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = doux(frame, quand + 3, fps, 12);
	const ts = sous ? doux(frame, sous.quand, fps, 12) : 0;
	return (
		<Carte quand={quand} x={72} y={RANG.y0 + (n - 1) * RANG.pas} largeur={936} hauteur={RANG.h} depuis="droite" clic>
			<Pastille n={n} quand={quand} style={{position: 'absolute', left: 25, top: 34}} />
			<div style={{position: 'absolute', left: 104, top: 12, width: 100, height: 100}}>{picto}</div>
			<div
				style={{
					position: 'absolute',
					left: 232,
					top: sous ? 35 - 18 * ts : 35,
					...etiquette,
					opacity: t,
					transform: `translateX(${(1 - t) * 24}px)`,
				}}
			>
				{texte}
			</div>
			{sous && frame >= sous.quand ? (
				<div style={{position: 'absolute', left: 234, top: 74, font: `500 29px/1.2 ${INTER}`, color: C.gris, opacity: ts, transform: `translateY(${(1 - ts) * 12}px)`}}>
					{sous.texte}
				</div>
			) : null}
		</Carte>
	);
};

const SceneListe: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at, finAt} = useTl();
	const qDebut = at('commencer');
	const q1 = at('la centralisation');
	const q2 = at('le recrutement');
	const q3 = at('la planification');
	const q4 = at("l'IA vocale");
	const qEt = finAt("l'IA vocale"); // « et… » : il annonce le dernier
	const q5 = at("l'évaluation des besoins");
	const q5b = at('pour faire les PPA');
	// le repère orange glisse vers la place dont il parle
	const arrivee = ressort(frame, qDebut, fps, 220, 13);
	const rang = [q2, q3, q4, qEt].reduce((acc, q) => acc + ressort(frame, q - 2, fps, 200, 15), 0);
	const yRepere = RANG.y0 + rang * RANG.pas + (RANG.h - 64) / 2;
	return (
		<>
			<Titre texte="*5* solutions IA." debut={debut} />
			{[1, 2, 3, 4, 5].map((n) => (
				<Place key={n} n={n} quand={debut + 4 + (n - 1) * 3} attente={n === 5} />
			))}
			{frame >= qDebut ? (
				<div
					style={{
						position: 'absolute',
						left: 40,
						top: yRepere,
						width: 12,
						height: 64,
						borderRadius: 6,
						background: C.orange,
						opacity: borne(arrivee * 1.5),
						transform: `translateX(${(1 - arrivee) * -30}px)`,
					}}
				/>
			) : null}
			<Ligne n={1} quand={q1} texte="La centralisation" picto={<Centralisation quand={q1 + 4} taille={100} />} />
			<Ligne n={2} quand={q2} texte="Le recrutement" picto={<Recrutement quand={q2 + 4} taille={100} />} />
			<Ligne n={3} quand={q3} texte="La planification" picto={<Planification quand={q3 + 4} taille={100} />} />
			<Ligne n={4} quand={q4} texte="L'IA vocale" picto={<IaVocale quand={q4 + 3} taille={100} />} />
			<Ligne
				n={5}
				quand={q5}
				texte="L'évaluation des besoins"
				picto={<Picto def={EVALUATION} quand={q5 + 3} taille={100} duree={9} />}
				sous={{texte: 'pour faire les PPA', quand: q5b}}
			/>
		</>
	);
};

export const video: Video = {
	id: 'cinq-solutions',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'Pour commencer', Scene: SceneListe},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
