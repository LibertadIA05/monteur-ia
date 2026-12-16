// « Le sprint de traçabilité avant la HAS » : interview au studio, rush DJI 0010 de 455,2 à 484,7 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/sprint-has/guide.json. Pas de question à l'écran (celle de 449-451 cite un pourcentage
// sans source). Seul chiffre à l'écran : « 5 ans », dit par Martin. Les mois sont des initiales, sans chiffre.
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic} from '../motion/Carte.tsx';
import {Picto, cercle, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {MALLETTE} from '../motion/pictos.ts';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

// ---- pictogrammes de la vidéo (viewBox 100 x 100), dessinés d'après ses phrases --------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « sur la traçabilité » : la feuille de suivi sur sa planchette, cochée ligne à ligne. */
const TRACABILITE: DefPicto = {
	traits: [rectArrondi(20, 14, 60, 78, 7), 'M 38 14 L 38 7 L 62 7 L 62 14', 'M 46 36 L 68 36', 'M 46 54 L 68 54', 'M 46 72 L 62 72'],
	accents: ['M 29 36 L 33 40 L 39 31', 'M 29 54 L 33 58 L 39 49', 'M 29 72 L 33 76 L 39 67'],
};

/** « missionner quelqu'un » : une personne. */
const QUELQUUN: DefPicto = {traits: [cercle(50, 30, 15), buste(50, 30, 15, 28, 94)]};

/** « garantir cette qualité de service » : la rosette, cochée. */
const QUALITE: DefPicto = {
	traits: [cercle(50, 38, 25), 'M 37 59 L 30 92 L 41 86 L 47 95 L 50 64', 'M 63 59 L 70 92 L 59 86 L 53 95 L 50 64'],
	accents: ['M 38 39 L 47 48 L 63 30'],
};

// ---- 1. Tous les 5 ans, l'audit HAS ; des courts sprints ---------------------------------------------------------
const PAGE = {l: 150, h: 170, pas: 180, x0: 33, haut: 74};
const centrePage = (i: number) => PAGE.x0 + i * PAGE.pas + PAGE.l / 2;
const AXE_Y = 300;

/** Une année : page de calendrier (anneaux, bandeau, douze cases de mois, sans chiffre). */
const PageAn: React.FC<{quand: number; i: number; orange?: number}> = ({quand, i, orange = Infinity}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 240, 13);
	if (frame < quand) {
		return null;
	}
	const o = borne((frame - orange) / 6);
	return (
		<div
			style={{
				position: 'absolute',
				left: PAGE.x0 + i * PAGE.pas,
				top: PAGE.haut,
				width: PAGE.l,
				height: PAGE.h,
				opacity: borne(s * 1.6),
				transform: `translateY(${(1 - s) * 34}px) scale(${0.86 + 0.14 * s})`,
			}}
		>
			<div style={{position: 'absolute', inset: 0, borderRadius: 14, border: `3px solid ${C.ardoise}`, background: '#fff', overflow: 'hidden'}}>
				<div style={{height: 32, background: C.ardoise}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 32, background: C.orange, opacity: o}} />
				<div
					style={{
						position: 'absolute',
						left: 14,
						right: 14,
						top: 46,
						bottom: 14,
						display: 'grid',
						gridTemplateColumns: 'repeat(3, 1fr)',
						gridTemplateRows: 'repeat(4, 1fr)',
						gap: 7,
					}}
				>
					{Array.from({length: 12}, (_, k) => (
						<div key={k} style={{background: C.ligne, borderRadius: 4}} />
					))}
				</div>
			</div>
			{[0.3, 0.7].map((p) => (
				<div key={p} style={{position: 'absolute', left: PAGE.l * p - 5, top: -11, width: 10, height: 24, borderRadius: 5, background: C.ardoise}} />
			))}
		</div>
	);
};

/** Le tampon « Audit HAS » qui tombe sur la cinquième année. */
const Tampon: React.FC<{quand: number; x: number; y: number}> = ({quand, x, y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 320, 15);
	if (frame < quand) {
		return null;
	}
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: 168,
				padding: '8px 0',
				textAlign: 'center',
				border: `5px solid ${C.orange}`,
				borderRadius: 14,
				background: 'rgba(255,255,255,0.94)',
				color: C.orange,
				font: `800 32px/1.1 ${POPPINS}`,
				letterSpacing: 0.5,
				opacity: borne(s * 2),
				transform: `rotate(-11deg) scale(${1.9 - 0.9 * s})`,
				boxShadow: '0 10px 24px rgba(246,116,43,.18)',
			}}
		>
			Audit
			<br />
			HAS
		</div>
	);
};

/** Jauge sans chiffres : au repos en bas, l'aiguille part « à fond » dans la zone orange. */
const Jauge: React.FC<{quand: number; fond: number}> = ({quand, fond}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const monte = ressort(frame, fond, fps, 140, 8);
	const repos = -64 + 5 * Math.sin((frame - quand) / 10);
	const vibre = frame >= fond ? 2.2 * Math.sin((frame - fond) * 1.9) : 0;
	const angle = frame < fond ? repos : repos + (80 - repos) * monte + vibre;
	const a = (angle * Math.PI) / 180;
	const orangeVisible = borne((frame - fond) / 8);
	return (
		<svg viewBox="0 0 200 120" width={200} height={120} style={{overflow: 'visible'}}>
			<path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={C.ligne} strokeWidth={14} strokeLinecap="round" />
			<path d="M 156.6 43.4 A 80 80 0 0 1 180 100" fill="none" stroke={C.orange} strokeWidth={14} strokeLinecap="round" opacity={0.35 + 0.65 * orangeVisible} />
			{[-60, -30, 0, 30, 60].map((d) => {
				const r = (d * Math.PI) / 180;
				return (
					<line key={d} x1={100 + 60 * Math.sin(r)} y1={100 - 60 * Math.cos(r)} x2={100 + 68 * Math.sin(r)} y2={100 - 68 * Math.cos(r)} stroke={C.grisClair} strokeWidth={3} strokeLinecap="round" />
				);
			})}
			<line x1={100} y1={100} x2={100 + 70 * Math.sin(a)} y2={100 - 70 * Math.cos(a)} stroke={C.ardoise} strokeWidth={6} strokeLinecap="round" />
			<circle cx={100} cy={100} r={9} fill={C.ardoise} />
		</svg>
	);
};

const SceneHas: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qTrac = at('traçabilité');
	const qTous = at('tous les');
	const q5 = at('5 ans');
	const qDir = at('les dirigeants');
	const qAudit = at("l'audit HAS");
	const qGen = at('Et généralement');
	const qSprint = at('des courts sprints');
	const qFond = at('mettre à fond');
	const qTrac2 = at('traçabilité#1');
	// l'axe du temps : il se trace, puis le curseur traverse les cinq années jusqu'à l'audit
	const axe = avance(frame, qTous + 8, qTous + 26);
	const pCurseur = interpolate(frame, [qDir, qAudit], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
	const xCurseur = centrePage(0) + (centrePage(4) - centrePage(0)) * pCurseur;
	const accolade = ressort(frame, q5, fps, 200, 14);
	// le sprint : une bande orange qui file vers l'audit, juste avant lui
	const sprint = avance(frame, qSprint + 2, qSprint + 14, Easing.out(Easing.cubic));
	const sprintDebut = centrePage(3) + 40;
	const sprintFin = centrePage(4) - 14;
	const vitesse = frame >= qSprint ? (frame - qSprint) % 12 : -1;
	const surligne = avance(frame, qTrac2, qTrac2 + 10);
	return (
		<>
			{frame < qGen ? <Titre texte="Tous les 5 ans,|*l'audit HAS*." debut={debut} instant /> : <Titre texte="Des *courts sprints*." debut={qGen} />}
			{/* la traçabilité, et sa jauge */}
			<Carte quand={qTrac} x={72} y={300} largeur={936} hauteur={150} clic>
				<div style={{position: 'absolute', left: 26, top: 22}}>
					<Picto def={TRACABILITE} quand={qTrac + 2} taille={106} />
				</div>
				<div style={{position: 'absolute', left: 156, top: 48, ...etiquette}}>
					La traçabilité
					<div style={{position: 'absolute', left: 0, bottom: -6, height: 7, borderRadius: 4, width: `${surligne * 100}%`, background: C.orange, opacity: 0.45}} />
				</div>
				{frame >= qFond ? (
					<div
						style={{
							position: 'absolute',
							left: 520,
							top: 50,
							font: `700 42px/1.1 ${POPPINS}`,
							color: C.orange,
							opacity: doux(frame, qFond + 4, fps, 10),
							transform: `translateX(${(1 - doux(frame, qFond + 4, fps, 10)) * 24}px)`,
						}}
					>
						À fond
					</div>
				) : null}
				<div style={{position: 'absolute', right: 34, top: 16}}>
					<Jauge quand={qTrac} fond={qFond + 2} />
				</div>
			</Carte>
			{/* le calendrier sur 5 ans */}
			<Carte quand={qTous} x={72} y={480} largeur={936} hauteur={410}>
				{/* l'accolade « 5 ans » au-dessus des cinq années */}
				<div
					style={{
						position: 'absolute',
						left: PAGE.x0,
						width: 4 * PAGE.pas + PAGE.l,
						top: 30,
						height: 16,
						borderTop: `4px solid ${C.ardoise}`,
						borderLeft: `4px solid ${C.ardoise}`,
						borderRight: `4px solid ${C.ardoise}`,
						borderRadius: '8px 8px 0 0',
						transform: `scaleX(${accolade})`,
						opacity: frame >= q5 ? 1 : 0,
					}}
				/>
				{frame >= q5 ? (
					<div
						style={{
							position: 'absolute',
							left: 468 - 80,
							width: 160,
							top: 8,
							textAlign: 'center',
							background: '#fff',
							font: `700 36px/1.2 ${POPPINS}`,
							color: C.ardoise,
							transform: `scale(${accolade})`,
						}}
					>
						5 ans
					</div>
				) : null}
				{[0, 1, 2, 3, 4].map((i) => (
					<PageAn key={i} i={i} quand={qTous + i * 4} orange={i === 4 ? qAudit : undefined} />
				))}
				{/* l'axe, les années, le curseur */}
				<svg width={936} height={410} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<line x1={centrePage(0)} y1={AXE_Y} x2={centrePage(0) + (centrePage(4) - centrePage(0)) * axe} y2={AXE_Y} stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" />
					{frame >= qDir ? <line x1={centrePage(0)} y1={AXE_Y} x2={xCurseur} y2={AXE_Y} stroke={C.orange} strokeWidth={8} strokeLinecap="round" opacity={0.35} /> : null}
					{[0, 1, 2, 3, 4].map((i) => (
						<circle key={i} cx={centrePage(i)} cy={AXE_Y} r={8 * borne((axe - i / 4) * 6 + 0.01)} fill={i === 4 && frame >= qAudit ? C.orange : C.ardoise} />
					))}
					{/* le sprint, juste avant l'audit */}
					{sprint > 0 ? (
						<>
							<rect x={sprintDebut} y={AXE_Y - 15} width={(sprintFin - sprintDebut) * sprint} height={30} rx={15} fill={C.orange} />
							{[0, 1, 2].map((k) => (
								<line
									key={k}
									x1={sprintDebut - 26 - k * 6 - (vitesse >= 0 ? vitesse * 2 : 0)}
									y1={AXE_Y - 12 + k * 12}
									x2={sprintDebut - 10 - k * 6 - (vitesse >= 0 ? vitesse * 2 : 0)}
									y2={AXE_Y - 12 + k * 12}
									stroke={C.orange}
									strokeWidth={4}
									strokeLinecap="round"
									opacity={vitesse >= 0 ? 1 - vitesse / 12 : 0}
								/>
							))}
						</>
					) : null}
					{frame >= qDir ? <circle cx={xCurseur} cy={AXE_Y} r={14} fill={C.orange} stroke="#fff" strokeWidth={4} /> : null}
				</svg>
				{sprint > 0 ? (
					<div
						style={{
							position: 'absolute',
							left: sprintDebut - 40,
							width: sprintFin - sprintDebut + 80,
							top: AXE_Y + 26,
							textAlign: 'center',
							font: `700 38px/1.1 ${POPPINS}`,
							color: C.orange,
							opacity: borne(sprint * 1.5),
							transform: `translateY(${(1 - sprint) * 12}px)`,
						}}
					>
						Sprint
					</div>
				) : null}
				{frame >= qSprint ? <Clic quand={qSprint + 2} /> : null}
				<Tampon quand={qAudit} x={centrePage(4) - 84 - 18} y={PAGE.haut + 40} />
				{frame >= qAudit ? <Clic quand={qAudit} /> : null}
			</Carte>
		</>
	);
};

// ---- 2. Quelqu'un dont ce n'est pas le métier ; noter, noter, noter -----------------------------------------------
/** La personne au bureau qui note : le stylo court sur la feuille tant qu'elle écrit. */
const Ecrivain: React.FC<{debut: number; fin: number}> = ({debut, fin}) => {
	const frame = useCurrentFrame();
	const actif = frame >= debut && frame < fin;
	const k = frame - debut;
	const px = 214 + (actif ? 20 * Math.sin(k * 0.5) + 9 * Math.sin(k * 1.7) : 0);
	const py = 268 + (actif ? 5 * Math.sin(k * 2.3) : 0);
	const trait = {fill: 'none', stroke: C.ardoise, strokeWidth: 8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg viewBox="0 0 300 330" width={300} height={330} style={{overflow: 'visible'}}>
			<path d={cercle(120, 82, 38)} {...trait} />
			<path d="M 42 300 C 42 196 74 156 120 156 C 166 156 196 190 202 226" {...trait} />
			<path d="M 160 298 L 176 276 L 288 276 L 272 298 Z" fill="#fff" stroke={C.ardoise} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 14 300 L 292 300" {...trait} />
			<path d={`M 168 196 Q 196 252 ${px - 10} ${py - 4}`} {...trait} />
			<path d={`M ${px} ${py} L ${px + 20} ${py - 38}`} fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round" />
		</svg>
	);
};

/** Une ligne d'écriture : un gribouillis qui se trace de gauche à droite. */
const Gribouillis: React.FC<{quand: number; largeur: number; duree?: number}> = ({quand, largeur, duree = 9}) => {
	const frame = useCurrentFrame();
	const p = avance(frame, quand, quand + duree, Easing.linear);
	if (p <= 0) {
		return null;
	}
	const pts: string[] = [];
	for (let x = 4; x <= largeur - 4; x += 5) {
		pts.push(`${pts.length ? 'L' : 'M'} ${x} ${13 + 7 * Math.sin(x / 8.5) * (0.55 + 0.45 * Math.sin(x / 29))}`);
	}
	return (
		<div style={{width: largeur * p, height: 26, overflow: 'hidden'}}>
			<svg width={largeur} height={26}>
				<path d={pts.join(' ')} fill="none" stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</div>
	);
};

const LIGNES = [420, 350, 400, 300, 380, 330, 410, 250];

const SceneQuelquun: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at, tl} = useTl();
	const qQui = at("quelqu'un");
	const qMetier = at('son métier');
	const qPas = at("n'est pas");
	const qFaire = at('de faire');
	const qN1 = at('noter');
	const qN2 = at('noter#1');
	const qN3 = at('noter#2');
	const qToutes = at('toutes les');
	const qInfos = at('informations');
	const qGarantir = at('pour garantir');
	const qQualite = at('qualité');
	// après le plein écran « qui va faire que ça » : la personne qui note (rien de l'avant ne repasse à la sortie du plein)
	const finPlein = Math.min(tl.pleins.find(([a]) => a >= debut)?.[1] ?? qN1, qN1);
	const apres = frame >= finPlein;
	const differe = ressort(frame, qPas, fps, 300, 12);
	const piles = [ressort(frame, qInfos, fps, 220, 13), ressort(frame, qInfos + 5, fps, 220, 13)];
	const temps = (i: number) => (i === 0 ? qN1 : i === 1 ? qN2 : i === 2 ? qN3 : qToutes + (i - 3) * 5);
	return (
		<>
			{apres ? <Titre texte="Noter, noter, *noter*." debut={finPlein} /> : <Titre texte="Ils vont missionner|*quelqu'un*." debut={debut} />}
			{!apres ? (
				<>
					<Carte quand={qQui} x={72} y={300} largeur={300} hauteur={420} clic>
						<div style={{position: 'absolute', left: 40, top: 34}}>
							<Picto def={QUELQUUN} quand={qQui + 2} taille={220} />
						</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...etiquette, fontSize: 44}}>Quelqu'un</div>
					</Carte>
					<Carte quand={qMetier} x={400} y={300} largeur={608} hauteur={190} depuis="droite">
						<div style={{position: 'absolute', left: 28, top: 35}}>
							<Picto def={MALLETTE} quand={qMetier + 2} taille={120} />
						</div>
						<div style={{position: 'absolute', left: 178, top: 64, ...etiquette}}>Son métier</div>
					</Carte>
					<Carte quand={qFaire} x={400} y={530} largeur={608} hauteur={190} depuis="droite">
						<div style={{position: 'absolute', left: 28, top: 35}}>
							<Picto def={TRACABILITE} quand={qFaire + 2} taille={120} />
						</div>
						<div style={{position: 'absolute', left: 178, top: 40, ...petit}}>de faire</div>
						<div style={{position: 'absolute', left: 178, top: 82, ...etiquette, fontSize: 42}}>de la traçabilité</div>
					</Carte>
					{frame >= qPas ? (
						<>
							<div
								style={{
									position: 'absolute',
									left: 704 - 40,
									top: 510 - 40,
									width: 80,
									height: 80,
									borderRadius: 40,
									background: C.orange,
									color: '#fff',
									textAlign: 'center',
									font: `700 58px/80px ${POPPINS}`,
									transform: `scale(${differe})`,
									boxShadow: '0 8px 20px rgba(246,116,43,.35)',
									zIndex: 2,
								}}
							>
								≠
							</div>
							<Clic quand={qPas} />
						</>
					) : null}
				</>
			) : (
				<>
					<Carte quand={finPlein} x={72} y={300} largeur={936} hauteur={420} clic>
						<div style={{position: 'absolute', left: 16, top: 50}}>
							<Ecrivain debut={qN1} fin={qGarantir} />
						</div>
						{/* les feuilles qui s'empilent : « toutes les informations » */}
						{piles.map((s, k) => (
							<div
								key={k}
								style={{
									position: 'absolute',
									left: 344,
									top: 26,
									width: 568,
									height: 368,
									borderRadius: 16,
									border: `3px solid ${C.ardoise}`,
									background: '#fff',
									opacity: frame >= qInfos + k * 5 ? borne(s * 1.6) : 0,
									transform: `translate(${(k + 1) * 9 * s}px, ${-(k + 1) * 7 * s}px) rotate(${(k + 1) * 1.6 * s}deg)`,
								}}
							/>
						))}
						<div style={{position: 'absolute', left: 340, top: 30, width: 568, height: 368, borderRadius: 16, border: `3px solid ${C.ardoise}`, background: '#fff', overflow: 'hidden'}}>
							<div style={{position: 'absolute', left: 58, top: 0, bottom: 0, width: 3, background: C.orange, opacity: 0.45}} />
							{LIGNES.map((l, i) => (
								<React.Fragment key={i}>
									<div style={{position: 'absolute', left: 0, right: 0, top: 58 + i * 40, height: 2, background: C.ligne}} />
									<div style={{position: 'absolute', left: 78, top: 58 + i * 40 - 24}}>
										<Gribouillis quand={temps(i)} largeur={l} duree={i < 3 ? 9 : 6} />
									</div>
								</React.Fragment>
							))}
						</div>
					</Carte>
					<Carte quand={qGarantir} x={72} y={750} largeur={936} hauteur={140} clic>
						<div style={{position: 'absolute', left: 24, top: 15}}>
							<Picto def={QUALITE} quand={qGarantir + 2} taille={110} />
						</div>
						<div style={{position: 'absolute', left: 160, top: 22, ...petit}}>Pour garantir</div>
						<div style={{position: 'absolute', left: 160, top: 62, ...etiquette, fontSize: 44}}>
							cette <span style={{color: frame >= qQualite ? C.orange : C.ardoise}}>qualité de service</span>
						</div>
					</Carte>
				</>
			)}
		</>
	);
};

// ---- 3. Tout au long de l'année -----------------------------------------------------------------------------------
const MOIS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const COL = {x0: 30, l: 73, case: 61};

/** Douze mois : des cases, des traits orange posés dedans (une note = un trait). */
const Annee: React.FC<{traits: (i: number) => number[]; curseur?: number}> = ({traits, curseur}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<>
			{MOIS.map((m, i) => (
				<div key={i} style={{position: 'absolute', left: COL.x0 + i * COL.l, top: 66, width: COL.case}}>
					<div style={{position: 'relative', height: 118, borderRadius: 10, background: '#F1F5F9', border: `2px solid ${C.ligne}`}}>
						{traits(i).map((q, k) => {
							const s = ressort(frame, q, fps, 260, 12);
							return frame >= q ? (
								<div
									key={k}
									style={{
										position: 'absolute',
										left: 9,
										right: 9,
										bottom: 10 + k * 15,
										height: 9,
										borderRadius: 5,
										background: C.orange,
										transform: `scaleX(${s})`,
										transformOrigin: '0 50%',
									}}
								/>
							) : null;
						})}
					</div>
					<div style={{textAlign: 'center', marginTop: 8, font: `600 26px/1 ${INTER}`, color: C.grisClair}}>{m}</div>
				</div>
			))}
			{curseur !== undefined && curseur > 0 && curseur < 1 ? (
				<div style={{position: 'absolute', left: COL.x0 + curseur * 12 * COL.l - 3, top: 56, width: 6, height: 140, borderRadius: 3, background: C.orange, opacity: 0.8}} />
			) : null}
		</>
	);
};

const SceneAnnee: Scene = ({debut, fin}) => {
	const frame = useCurrentFrame();
	const {at, finAt} = useTl();
	const qPermet = at('elle permet');
	const qLong = at('tout au long');
	// la dernière note se pose 8 images avant le plan de fin : l'année est pleine quand le haut disparaît
	const qFin = Math.min(finAt("de l'année"), fin) - 8;
	// le sprint : tout s'entasse dans les derniers mois
	const tas = (i: number) => (i < 10 ? [] : Array.from({length: i === 10 ? 3 : 7}, (_, k) => debut + 8 + (i - 10) * 6 + k * 2));
	// tout au long de l'année : deux notes par mois, posées au fil de l'année
	const d0 = qPermet + 4;
	const pas = Math.max(2, (qFin - d0) / 12);
	const reparti = (i: number) => [d0 + i * pas, d0 + i * pas + pas / 2];
	const curseur = interpolate(frame, [d0, d0 + 12 * pas], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<>
			<Titre texte="Tout au long|de *l'année*." debut={debut} />
			<Carte quand={debut + 4} x={72} y={300} largeur={936} hauteur={250}>
				<div style={{position: 'absolute', left: 30, top: 18, ...petit}}>Le sprint</div>
				<Annee traits={tas} />
			</Carte>
			<Carte quand={qPermet} x={72} y={580} largeur={936} hauteur={250} clic>
				<div style={{position: 'absolute', left: 30, top: 18, ...petit}}>
					Elle permet de faire ça, <span style={{color: frame >= qLong ? C.orange : C.gris, fontWeight: 600}}>tout au long de l'année</span>
				</div>
				<Annee traits={reparti} curseur={curseur} />
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'sprint-has',
	chapitres: [
		{Scene: SceneHas},
		{debut: 'En fait', Scene: SceneQuelquun},
		{debut: "Et aujourd'hui", Scene: SceneAnnee},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
