// « Mes objectifs » : interview au studio, rush DJI 0011 de 402,9 à 432,3 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/objectifs/guide.json. Chiffres à l'écran : seulement ceux de la question (12, 18, 24 mois).
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {Picto, cercle, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE, LUNE, PERSONNES, TELEPHONE} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 44px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 29px/1.2 ${INTER}`, color: C.gris};

// ---- pictogrammes de ce clip (viewBox 100 x 100) ------------------------------------------------------------------

/** « mes offres » (1/3) : le planning de la semaine. */
const PLANNING: DefPicto = {
	traits: [rectArrondi(12, 18, 76, 68, 8), 'M 12 36 L 88 36', 'M 37 36 L 37 86', 'M 63 36 L 63 86', 'M 12 61 L 88 61', 'M 32 10 L 32 24', 'M 68 10 L 68 24'],
	pleins: ['M 40 39 H 60 V 58 H 40 Z'],
};

/** « mes offres » (3/3) : le dossier. */
const DOSSIER: DefPicto = {
	traits: ['M 12 30 Q 12 24 18 24 L 40 24 L 48 33 L 82 33 Q 88 33 88 39 L 88 78 Q 88 84 82 84 L 18 84 Q 12 84 12 78 Z'],
	accents: ['M 12 46 L 88 46'],
};

/** L'administratif : une pile de feuilles. */
const PAPIERS: DefPicto = {
	traits: [rectArrondi(30, 12, 52, 66, 6), 'M 22 22 L 22 88 L 72 88', 'M 40 30 L 72 30', 'M 40 42 L 72 42', 'M 40 54 L 62 54'],
};

/** Le soleil, tracé vite (quatre rayons) : il se dessine pendant « journée », juste avant le plan de fin. */
const SOLEIL_VITE: DefPicto = {traits: [cercle(50, 50, 17), 'M 50 12 L 50 24', 'M 50 76 L 50 88', 'M 12 50 L 24 50', 'M 76 50 L 88 50']};

/** Étincelle orange : l'agence qui a l'IA. */
const ETINCELLE = 'M 50 8 C 54 40 60 46 92 50 C 60 54 54 60 50 92 C 46 60 40 54 8 50 C 40 46 46 40 50 8 Z';

// ---- 1. La question : l'horizon des 12, 18, 24 mois ---------------------------------------------------------------

/** Une page de calendrier qui tombe sur l'axe, avec le nombre de mois dit dans la question. */
const PageMois: React.FC<{quand: number; texte: string; mois: number; x: number; y: number}> = ({quand, texte, mois, x, y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 230, 12);
	const m = doux(frame, mois, fps, 12);
	if (frame < quand) {
		return null;
	}
	return (
		<div
			style={{
				position: 'absolute',
				left: x - 75,
				top: y,
				width: 150,
				height: 180,
				opacity: borne(s * 1.6),
				transformOrigin: '50% 100%',
				transform: `translateY(${(1 - s) * 50}px) scale(${0.7 + 0.3 * s})`,
			}}
		>
			<div style={{position: 'absolute', left: 0, right: 0, top: 10, bottom: 0, borderRadius: 18, border: `4px solid ${C.ardoise}`, background: '#fff', overflow: 'hidden'}}>
				<div style={{height: 32, background: C.orange}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 48 - 12 * m, textAlign: 'center', font: `700 72px/1 ${POPPINS}`, color: C.ardoise, letterSpacing: -1}}>{texte}</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 116, textAlign: 'center', font: `600 30px/1 ${INTER}`, color: C.gris, opacity: m, transform: `translateY(${(1 - m) * 10}px)`}}>
					mois
				</div>
			</div>
			{[40, 101].map((l) => (
				<div key={l} style={{position: 'absolute', left: l, top: 0, width: 9, height: 24, borderRadius: 5, background: C.ardoise}} />
			))}
		</div>
	);
};

/** Le drapeau planté au bout de l'horizon : le mât se dessine, la toile orange flotte. */
const Drapeau: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const mat = avance(frame, quand, quand + 8);
	const toile = ressort(frame, quand + 5, fps, 220, 11);
	const k = frame - quand;
	const points: string[] = [];
	for (let i = 0; i <= 14; i++) {
		const x = 22 + (i / 14) * 70 * toile;
		points.push(`${x},${8 + 5 * Math.sin(k / 4 + i / 2.2) * (i / 14)}`);
	}
	for (let i = 14; i >= 0; i--) {
		const x = 22 + (i / 14) * 70 * toile;
		points.push(`${x},${58 + 5 * Math.sin(k / 4 + i / 2.2) * (i / 14)}`);
	}
	return (
		<svg width={110} height={170} viewBox="0 0 110 170" style={{position: 'absolute', overflow: 'visible'}}>
			<line x1={20} y1={166} x2={20} y2={166 - 162 * mat} stroke={C.ardoise} strokeWidth={6} strokeLinecap="round" />
			{toile > 0.01 ? <polygon points={points.join(' ')} fill={C.orange} /> : null}
		</svg>
	);
};

const SceneQuestion: Scene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q12 = at('12');
	const q18 = at('18');
	const q24 = at('24');
	const qMois = at('prochains mois');
	const qObj = at('objectifs');
	const AXE = {x0: 60, x1: 830, y: 318};
	const X = {m12: 210, m18: 430, m24: 650, fin: 848};
	const trace = avance(frame, q12 - 2, q24 + 10);
	const fleche = avance(frame, qMois, qMois + 8);
	const pion =
		X.m12 +
		(X.m18 - X.m12) * ressort(frame, q18, fps, 160, 15) +
		(X.m24 - X.m18) * ressort(frame, q24, fps, 160, 15) +
		(X.fin - 40 - X.m24) * ressort(frame, qObj, fps, 140, 15);
	const pionS = ressort(frame, q12 + 2, fps, 240, 12);
	return (
		<>
			<Question de="Et là, pour" a="objectifs" taille={62} />
			<Carte quand={q12 - 4} x={72} y={455} largeur={936} hauteur={410} clic>
				<svg width={936} height={410} style={{position: 'absolute', inset: 0}}>
					<line x1={AXE.x0} y1={AXE.y} x2={AXE.x0 + (AXE.x1 - AXE.x0) * trace} y2={AXE.y} stroke={C.ardoise} strokeWidth={5} strokeLinecap="round" />
					{fleche > 0 ? (
						<path
							d={`M ${AXE.x1 - 2} ${AXE.y} L ${AXE.x1 + 40 * fleche} ${AXE.y} M ${AXE.x1 + 40 * fleche - 14} ${AXE.y - 13} L ${AXE.x1 + 40 * fleche} ${AXE.y} L ${AXE.x1 + 40 * fleche - 14} ${AXE.y + 13}`}
							fill="none"
							stroke={C.ardoise}
							strokeWidth={5}
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					) : null}
					{[
						[X.m12, q12],
						[X.m18, q18],
						[X.m24, q24],
					].map(([x, q]) => (
						<circle key={x} cx={x} cy={AXE.y} r={10 * ressort(frame, q, fps, 260, 11)} fill={C.ardoise} />
					))}
				</svg>
				<PageMois quand={q12} texte="12" mois={qMois} x={X.m12} y={96} />
				<PageMois quand={q18} texte="18" mois={qMois + 3} x={X.m18} y={96} />
				<PageMois quand={q24} texte="24" mois={qMois + 6} x={X.m24} y={96} />
				<div style={{position: 'absolute', left: X.fin - 40, top: AXE.y - 166}}>
					<Drapeau quand={qObj} />
				</div>
				{frame >= q12 ? (
					<div
						style={{
							position: 'absolute',
							left: pion - 19,
							top: AXE.y - 19,
							width: 38,
							height: 38,
							borderRadius: 19,
							background: C.orange,
							border: '5px solid #fff',
							boxShadow: '0 6px 16px rgba(246,116,43,.35)',
							transform: `scale(${pionS})`,
						}}
					/>
				) : null}
			</Carte>
			{frame >= qObj ? <Clic quand={qObj} /> : null}
		</>
	);
};

// ---- 2. Les objectifs : mes offres dans les agences, puis l'IA au global ------------------------------------------

/** Des mots qui arrivent au moment où ils sont dits. */
const Dits: React.FC<{parts: [string, number][]; style: React.CSSProperties}> = ({parts, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div style={style}>
			{parts.map(([t, q], i) => {
				const s = doux(frame, q, fps, 10);
				return (
					<span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: s, transform: `translateY(${(1 - s) * 14}px)`}}>
						{t}
					</span>
				);
			})}
		</div>
	);
};

/** Une agence (toit, murs, porte) ; servie = la porte s'allume en orange. */
const JAMAIS = 1e6;
const Agence: React.FC<{quand: number; taille: number; servie?: number; etincelle?: number}> = ({quand, taille, servie = JAMAIS, etincelle = JAMAIS}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const porte = frame >= servie ? ressort(frame, servie, fps, 240, 12) : 0;
	const e = frame >= etincelle ? ressort(frame, etincelle, fps, 260, 9) : 0;
	const scint = frame >= etincelle ? 1 + 0.12 * Math.sin((frame - etincelle) / 4) : 1;
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={AGENCE} quand={quand} taille={taille} duree={10} />
			{frame >= servie ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0}}>
					<rect x={42} y={64 + 22 * (1 - porte)} width={16} height={22 * porte} fill={C.orange} />
				</svg>
			) : null}
			{frame >= etincelle ? (
				<svg viewBox="0 0 100 100" width={taille * 0.42} height={taille * 0.42} style={{position: 'absolute', right: -taille * 0.08, top: -taille * 0.12, overflow: 'visible'}}>
					<path d={ETINCELLE} fill={C.orange} style={{transformOrigin: '50px 50px', transform: `scale(${e * scint}) rotate(${(1 - e) * 60}deg)`}} />
				</svg>
			) : null}
		</div>
	);
};

const OFFRES = [PLANNING, TELEPHONE, DOSSIER];

const SceneObjectifs: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qDev = at('de développer');
	const qOffres = at('mes offres');
	const qAgences = at('les agences');
	const qDomicile = at('à domicile');
	const qDev2 = at('développer tout');
	const qIA = at("l'IA");
	const qGlobal = at('au global');
	const qDans = at("dans l'aide");
	// carte 1 : trois offres qui partent chacune dans une agence
	const tuile = {x: [30, 142, 254], y: 182, t: 100};
	const agX = [420, 590, 760];
	const agY = 162;
	const depart = (k: number) => qDomicile + k * 6;
	// carte 2 : le champ des agences, l'onde orange part du centre
	const cols = 7;
	const champ = Array.from({length: 14}, (_, i) => {
		const c = i % cols;
		const l = Math.floor(i / cols);
		const x = 96 + 124 * c;
		const y = 176 + 76 * l;
		const d = Math.hypot(x - 468, y - 210);
		return {x, y, d, servie: l === 0 && c >= 2 && c <= 4};
	});
	const onde = avance(frame, qGlobal, qGlobal + 26, Easing.out(Easing.cubic));
	return (
		<>
			<Titre texte="Les objectifs|sont *clairs*." debut={debut} taille={72} />
			{/* 1. Développer mes offres dans les agences d'aide à domicile */}
			<Carte quand={qDev - 6} x={72} y={282} largeur={936} hauteur={318} clic>
				<Pastille n={1} quand={qDev - 6} style={{position: 'absolute', left: 30, top: 28}} />
				<Dits parts={[['Développer', qDev], ['mes offres', qOffres]]} style={{...etiquette, position: 'absolute', left: 106, top: 30}} />
				<Dits parts={[["dans les agences d'aide à domicile", qAgences]]} style={{...petit, position: 'absolute', left: 106, top: 86}} />
				{OFFRES.map((def, k) => {
					// l'offre reste dans le stock (à gauche) ; sa copie part dans l'agence
					const q = qOffres + 2 + k * 4;
					if (frame < q) {
						return null;
					}
					const s = ressort(frame, q, fps, 230, 12);
					const p = avance(frame, depart(k), depart(k) + 16, Easing.inOut(Easing.cubic));
					const x0 = tuile.x[k];
					const x1 = agX[k] + 80;
					const y1 = agY - 14;
					const tuileA = (x: number, y: number, echelle: number, bord: string, cle: string) => (
						<div
							key={cle}
							style={{
								position: 'absolute',
								left: x,
								top: y,
								width: tuile.t,
								height: tuile.t,
								borderRadius: 18,
								background: '#fff',
								border: `3px solid ${bord}`,
								boxShadow: '0 8px 18px rgba(15,23,42,.10)',
								opacity: borne(s * 1.6),
								transformOrigin: '0 0',
								transform: `scale(${echelle})`,
								zIndex: 2,
							}}
						>
							<div style={{position: 'absolute', left: 12, top: 12}}>
								<Picto def={def} quand={q + 2} taille={70} duree={10} epaisseur={5.5} />
							</div>
						</div>
					);
					return (
						<React.Fragment key={k}>
							{tuileA(x0, tuile.y, 0.75 + 0.25 * s, C.ligne, 'stock')}
							{p > 0
								? tuileA(
										x0 + (x1 - x0) * p,
										tuile.y + (y1 - tuile.y) * p - 30 * Math.sin(Math.PI * p),
										1 - 0.5 * p,
										p > 0.98 ? C.orange : C.ligne,
										'copie',
									)
								: null}
						</React.Fragment>
					);
				})}
				{agX.map((x, k) => (
					<div key={k} style={{position: 'absolute', left: x, top: agY}}>
						<Agence quand={qAgences + k * 3} taille={130} servie={depart(k) + 16} />
					</div>
				))}
				{frame >= depart(0) + 16 ? <Clic quand={depart(0) + 16} /> : null}
			</Carte>
			{/* 2. Développer l'IA au global dans l'aide à domicile */}
			<Carte quand={qDev2 - 4} x={72} y={620} largeur={936} hauteur={294} clic>
				<Pastille n={2} quand={qDev2 - 4} style={{position: 'absolute', left: 30, top: 26}} />
				<Dits
					parts={[
						['Développer', qDev2],
						["l'IA", qIA],
						['au global', qGlobal],
					]}
					style={{...etiquette, position: 'absolute', left: 106, top: 28}}
				/>
				<Dits parts={[["dans l'aide à domicile", qDans]]} style={{...petit, position: 'absolute', left: 106, top: 82}} />
				{onde > 0 && onde < 1 ? (
					<div
						style={{
							position: 'absolute',
							left: 468 - 520 * onde,
							top: 210 - 520 * onde,
							width: 1040 * onde,
							height: 1040 * onde,
							borderRadius: '50%',
							border: `6px solid ${C.orange}`,
							opacity: 0.55 * (1 - onde),
						}}
					/>
				) : null}
				{champ.map((a, i) => {
					const apparait = a.servie ? qDev2 : qIA + Math.round(a.d / 40);
					const allume = a.servie ? qDev2 + 4 : qGlobal + Math.round((a.d / 520) * 26);
					return (
						<div key={i} style={{position: 'absolute', left: a.x - 33, top: a.y - 36}}>
							<Agence quand={apparait} taille={66} servie={allume} etincelle={a.servie ? qIA : allume + 2} />
						</div>
					);
				})}
				{frame >= qGlobal ? <Clic quand={qGlobal} /> : null}
			</Carte>
		</>
	);
};

// ---- 3. Passer beaucoup moins de temps : l'administratif ronge la journée, puis rend le temps à l'humain ------------

const BARRE = {x: 60, y: 120, l: 816, h: 380};

const SceneTemps: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	// chaque chose arrive quand elle est dite : l'administratif sur « administratifs », la morsure sur « rongent »,
	// le soleil et la lune sur « journée » (consigne du 08/12/2026 : rien avant les mots)
	const qAdmin = at('administratifs');
	const qRonge = at('rongent');
	const qJournee = at('journée');
	const arrive = avance(frame, qAdmin, qAdmin + 14, Easing.out(Easing.cubic));
	const ronge = avance(frame, qRonge, qRonge + 28, Easing.inOut(Easing.quad));
	const w = BARRE.l * (0.3 * arrive + 0.46 * ronge);
	const machoire = frame >= qRonge ? 9 * Math.sin((frame - qRonge) * 0.9) : 0;
	const centreHumain = (w + 24 + BARRE.l) / 2;
	const tailleHumain = 150 - 34 * ronge;
	const dents: string[] = [];
	const n = 6;
	for (let i = 0; i < n; i++) {
		const y0 = (BARRE.h / n) * i;
		const y1 = (BARRE.h / n) * (i + 1);
		dents.push(`${w - 1},${y0}`, `${w + 24 * arrive},${(y0 + y1) / 2 + machoire}`, `${w - 1},${y1}`);
	}
	return (
		<>
			<Titre texte="Passer *beaucoup moins*|de temps." debut={debut} taille={72} />
			<Carte quand={debut + 2} x={72} y={282} largeur={936} hauteur={560} clic>
				<div style={{position: 'absolute', left: BARRE.x - 6, top: 18}}>
					<Picto def={SOLEIL_VITE} quand={qJournee - 4} taille={84} duree={8} />
				</div>
				<div style={{position: 'absolute', left: BARRE.x + BARRE.l - 76, top: 22}}>
					{/* LUNE n'a que des formes pleines : elles se montrent 15 images après « quand », donc à « journée » + 1 */}
					<Picto def={LUNE} quand={qJournee - 14} taille={76} />
				</div>
				{/* la journée */}
				<div
					style={{
						position: 'absolute',
						left: BARRE.x,
						top: BARRE.y,
						width: BARRE.l,
						height: BARRE.h,
						borderRadius: 28,
						border: `4px solid ${C.ardoise}`,
						background: '#fff',
						overflow: 'hidden',
						boxSizing: 'border-box',
					}}
				>
					{/* l'administratif */}
					{frame >= qAdmin ? (
						<>
							<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(0, w), background: C.ligne, overflow: 'hidden'}}>
								{[30, 230, 430].map((x, i) => (
									<div key={x} style={{position: 'absolute', left: x, top: 110}}>
										<Picto def={PAPIERS} quand={qAdmin + i * 4} taille={150} duree={10} />
									</div>
								))}
							</div>
							<svg width={BARRE.l} height={BARRE.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
								<polygon points={dents.join(' ')} fill={C.ligne} />
							</svg>
						</>
					) : null}
					{/* l'équipe (« leur ») */}
					<div style={{position: 'absolute', left: centreHumain - tailleHumain / 2, top: BARRE.h / 2 - tailleHumain / 2 - 8, width: tailleHumain, height: tailleHumain}}>
						<Picto def={PERSONNES} quand={debut + 4} taille={tailleHumain} />
					</div>
				</div>
				{/* les miettes de la journée, pendant la morsure */}
				{Array.from({length: 8}, (_, i) => {
					const s = qRonge + 2 + i * 3;
					const k = frame - s;
					if (k < 0 || k > 16) {
						return null;
					}
					const wS = BARRE.l * (0.3 + 0.46 * avance(s, qRonge, qRonge + 28, Easing.inOut(Easing.quad)));
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: BARRE.x + wS + 6 + (i % 3) * 9,
								top: BARRE.y + BARRE.h + 2 + k * k * 0.45,
								width: 12 - (i % 2) * 3,
								height: 12 - (i % 2) * 3,
								borderRadius: 3,
								background: C.grisClair,
								opacity: interpolate(k, [0, 4, 16], [0, 1, 0]),
								transform: `rotate(${k * 18 + i * 40}deg)`,
							}}
						/>
					);
				})}
			</Carte>
			{frame >= qAdmin ? <Clic quand={qAdmin} /> : null}
			{frame >= qRonge ? <Clic quand={qRonge} /> : null}
		</>
	);
};

export const video: Video = {
	id: 'objectifs',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: "c'est déjà", Scene: SceneObjectifs},
		{debut: 'passer', Scene: SceneTemps},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
