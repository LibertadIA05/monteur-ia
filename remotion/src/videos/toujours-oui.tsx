// « La personne qui dit toujours oui » : interview au studio, rush DJI 0010 de 770,5 à 857,0 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/toujours-oui/guide.json. Aucun compteur chiffré : les soldes sont des barres sans graduation.
// Aucun chiffre à l'écran hors sous-titres (« trois agences » reste dans le sous-titre seulement, 🔴 à vérifier). Aucun client, aucun logiciel nommé.
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};
const HACHURES = `repeating-linear-gradient(135deg, ${C.ligne} 0 12px, #F1F5F9 12px 24px)`;

// ---- pictogrammes de ce clip (viewBox 100 x 100), dessinés d'après ses phrases --------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « cette personne » : une intervenante, sans aucun trait qui la rende reconnaissable. */
const PERSONNE: DefPicto = {traits: [cercle(50, 30, 16), buste(50, 30, 16, 28, 94)]};

/** « les plannings » : la semaine en tableau, une case prise en orange. */
const PLANNING: DefPicto = {
	traits: [rectArrondi(10, 18, 80, 70, 9), 'M 10 38 L 90 38', 'M 36.7 38 L 36.7 88', 'M 63.3 38 L 63.3 88', 'M 10 63 L 90 63'],
	accents: ['M 30 10 L 30 24', 'M 70 10 L 70 24'],
	pleins: [rectArrondi(40.5, 42, 19, 17, 3)],
};

/** « moins visibles par vous » : l'œil, barré en orange. */
const OEIL: DefPicto = {
	traits: ['M 8 50 C 28 20 72 20 92 50 C 72 80 28 80 8 50 Z', cercle(50, 50, 12)],
	accents: ['M 20 84 L 80 16'],
};

/** « payer beaucoup d'heures sup » : la pièce, avec le signe euro (aucun montant). */
const PIECE: DefPicto = {
	traits: [cercle(50, 50, 40)],
	accents: ['M 63 33 C 50 24 33 31 33 50 C 33 69 50 76 63 67', 'M 24 45 L 52 45', 'M 24 56 L 50 56'],
};

// ---- 1. La question (titre dès l'image 0) -------------------------------------------------------------------------
const SceneQuestion: Scene = () => {
	const {at} = useTl();
	const qPlanning = at('plannings');
	const qClient = at("d'un client");
	return (
		<>
			<Question de="Et tu m'avais parlé" a="pour ça" taille={62} />
			<Carte quand={qPlanning} x={72} y={684} largeur={444} hauteur={210} clic>
				<div style={{position: 'absolute', left: 26, top: 40}}>
					<Picto def={PLANNING} quand={qPlanning + 2} taille={140} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 62, ...etiquette, fontSize: 40}}>Les<br />plannings</div>
			</Carte>
			<Carte quand={qClient} x={540} y={684} largeur={468} hauteur={210}>
				<div style={{position: 'absolute', left: 26, top: 40}}>
					<Picto def={AGENCE} quand={qClient + 2} taille={140} />
				</div>
				{/* 08/12/2026, vérification des faits : pas « Un client » à l'écran (aucun client de planning au dossier) */}
				<div style={{position: 'absolute', left: 190, top: 62, ...etiquette, fontSize: 40}}>Un exemple<br />concret</div>
			</Carte>
		</>
	);
};

// ---- 2. Le planning : toujours la même remplaçante -----------------------------------------------------------------
const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
const G = {x0: 146, col: 145, gap: 10, y0: 84, ligne: 128, gapL: 14};
const caseX = (j: number) => G.x0 + j * (G.col + G.gap);
const caseY = (l: number) => G.y0 + l * (G.ligne + G.gapL);
// la semaine de départ : ligne 0 = la personne qui dit toujours oui (ses jours libres : mardi, jeudi, vendredi)
const DEPART = [
	[1, 0, 1, 0, 0],
	[1, 1, 0, 1, 1],
	[0, 1, 1, 1, 0],
];
type Absence = {l: number; j: number; absente: number; remplace: number};

const Bloc: React.FC<{l: number; j: number; s: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({l, j, s, style, children}) => (
	<div
		style={{
			position: 'absolute',
			left: caseX(j) + 6,
			top: caseY(l) + 14,
			width: G.col - 12,
			height: G.ligne - 28,
			borderRadius: 16,
			background: C.ligne,
			transform: `scale(${s})`,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			...style,
		}}
	>
		{children}
	</div>
);

const Planning: React.FC<{quand: number; absences: Absence[]; bien: number}> = ({quand, absences, bien}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const check = ressort(frame, bien, fps, 260, 10);
	const souligne = frame >= bien ? 0.5 + 0.5 * Math.sin(((frame - bien) / fps) * Math.PI * 2) : 0;
	return (
		<Carte quand={quand} x={72} y={300} largeur={936} hauteur={520}>
			{JOURS.map((d, j) => (
				<div
					key={d}
					style={{
						position: 'absolute',
						left: caseX(j),
						top: 30,
						width: G.col,
						textAlign: 'center',
						font: `600 30px/1 ${INTER}`,
						color: C.gris,
						opacity: doux(frame, quand + 4 + j * 2, fps, 10),
					}}
				>
					{d}
				</div>
			))}
			{/* le cadre orange de sa ligne, qui pulse après « parce qu'elle est bien » */}
			{frame >= bien ? (
				<div
					style={{
						position: 'absolute',
						left: 12,
						top: caseY(0) + 4,
						width: 912,
						height: G.ligne - 8,
						borderRadius: 22,
						border: `4px solid ${C.orange}`,
						opacity: 0.35 + 0.45 * souligne,
					}}
				/>
			) : null}
			{DEPART.map((ligne, l) => (
				<React.Fragment key={l}>
					<div style={{position: 'absolute', left: 22, top: caseY(l) + 14}}>
						<Picto def={PERSONNE} quand={quand + 4 + l * 4} taille={100} couleur={l === 0 ? C.orange : C.ardoise} />
					</div>
					{ligne.map((v, j) => {
						const s = ressort(frame, quand + 8 + (l * 5 + j), fps, 220, 13);
						const abs = absences.find((a) => a.l === l && a.j === j);
						if (!v || frame < quand + 8 + (l * 5 + j)) {
							return null;
						}
						if (abs && frame >= abs.absente) {
							const k = ressort(frame, abs.absente, fps, 260, 12);
							return (
								<Bloc key={j} l={l} j={j} s={0.9 + 0.1 * k} style={{background: HACHURES, border: `3px dashed ${C.grisClair}`}}>
									<span style={{font: `600 24px/1 ${INTER}`, color: C.gris}}>Absence</span>
								</Bloc>
							);
						}
						return <Bloc key={j} l={l} j={j} s={s} />;
					})}
				</React.Fragment>
			))}
			{/* chaque absence : le créneau monte dans sa ligne à elle, en orange, « Oui » */}
			{absences.map((a, i) => {
				if (frame < a.remplace) {
					return null;
				}
				const vol = avance(frame, a.remplace, a.remplace + 9, Easing.out(Easing.cubic));
				const pop = ressort(frame, a.remplace + 7, fps, 300, 10);
				const dy = (caseY(a.l) - caseY(0)) * (1 - vol);
				const flotte = Math.sin((frame - a.remplace) / 9 + i) * 2.5;
				return (
					<Bloc key={`r${i}`} l={0} j={a.j} s={vol < 1 ? 0.86 : 0.9 + 0.1 * pop} style={{background: C.orange, top: caseY(0) + 14 + dy + flotte, boxShadow: '0 8px 18px rgba(246,116,43,.3)'}}>
						<span style={{font: `700 36px/1 ${POPPINS}`, color: '#fff'}}>Oui</span>
					</Bloc>
				);
			})}
			{absences.slice(0, 1).map((a) => (
				<React.Fragment key="clics">
					<Clic quand={a.absente} />
					<Clic quand={a.remplace + 7} />
				</React.Fragment>
			))}
			{/* « parce qu'elle est bien » : la coche sur elle */}
			{frame >= bien ? (
				<div
					style={{
						position: 'absolute',
						left: 92,
						top: caseY(0) + 6,
						width: 44,
						height: 44,
						borderRadius: 22,
						background: C.orange,
						transform: `scale(${check})`,
						boxShadow: '0 4px 10px rgba(246,116,43,.35)',
					}}
				>
					<svg viewBox="0 0 44 44" width={44} height={44}>
						<path d="M 12 23 L 19 30 L 32 15" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</div>
			) : null}
		</Carte>
	);
};

const ScenePlanning: Scene = ({debut}) => {
	const {at} = useTl();
	const qCarte = at("C'est qu'aujourd'hui");
	const q1 = at("en cas d'absence");
	const r1 = at('cette personne répondra');
	const q2 = at('tout le temps');
	const q3 = at('dit tout le temps oui');
	const bien = at("parce qu'elle est bien");
	const absences: Absence[] = [
		{l: 2, j: 1, absente: q1 + 4, remplace: r1 + 4},
		{l: 1, j: 3, absente: q2, remplace: q2 + 10},
		{l: 1, j: 4, absente: q3, remplace: q3 + 10},
	];
	return (
		<>
			<Titre texte="En cas|*d'absence*…" debut={debut} />
			<Planning quand={qCarte} absences={absences} bien={bien} />
		</>
	);
};

// ---- 3 et 4. Le compteur de chacune : son solde énorme, les autres en négatif ---------------------------------------
const AXE0 = 470; // le zéro des soldes, en x de la carte (aucune graduation, aucun chiffre)
const MOIS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const LIGNES = {oui: 100, a: 290, b: 396};

const Barre: React.FC<{y: number; long: number; couleur: string; hachee?: boolean; children?: React.ReactNode}> = ({y, long, couleur, hachee, children}) => {
	const gauche = long >= 0 ? AXE0 : AXE0 + long;
	return (
		<div
			style={{
				position: 'absolute',
				left: gauche,
				top: y + 24,
				width: Math.abs(long),
				height: 48,
				borderRadius: 12,
				background: hachee ? `repeating-linear-gradient(135deg, ${couleur} 0 10px, #475569 10px 20px)` : couleur,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				overflow: 'hidden',
			}}
		>
			{children}
		</div>
	);
};

const Compteurs: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qAnnee = at("à la fin de l'année");
	const qSolde = at('solde de modulation');
	const qEnorme = at('énorme');
	const qPayer = at('vous lui payez');
	const qHS = at("d'heures sup");
	const qPers = at('pour des personnes');
	const qVis = at('moins visibles');
	const qNeg = at('solde négatif');
	// l'année qui passe : le curseur court de janvier à décembre, son solde monte avec
	const annee = avance(frame, qAnnee, qAnnee + 34, Easing.inOut(Easing.quad));
	const enorme = ressort(frame, qEnorme, fps, 140, 9);
	const tremble = frame >= qEnorme && frame < qEnorme + 14 ? Math.sin((frame - qEnorme) * 2.4) * 4 * (1 - (frame - qEnorme) / 14) : 0;
	const longOui = (frame >= quand + 10 ? 40 * doux(frame, quand + 10, fps, 12) : 0) + 330 * annee + 250 * enorme;
	const pousse = frame >= qEnorme ? 1 + 0.03 * Math.sin(((frame - qEnorme) / fps) * Math.PI * 1.6) : 1;
	// les autres : petit solde positif, puis négatif
	const neg = ressort(frame, qNeg, fps, 120, 12);
	const longAutre = (base: number) => (frame >= qPers ? base * doux(frame, qPers + 4, fps, 12) : 0) * (1 - neg) - 230 * neg;
	const effacees = doux(frame, qVis, fps, 18);
	const ombre = 1 - 0.6 * effacees;
	const curseur = AXE0 + 6 + annee * (906 - AXE0 - 12);
	return (
		<Carte quand={quand} x={72} y={300} largeur={936} hauteur={580} style={{overflow: 'visible'}}>
			<div style={{position: 'absolute', inset: 0, transform: `translateX(${tremble}px)`}}>
			<div style={{position: 'absolute', left: 30, top: 26, ...etiquette, fontSize: 38, opacity: doux(frame, qAnnee, fps, 12)}}>
				À la fin de <span style={{color: C.orange}}>l'année</span>
			</div>
			{/* les mois de l'année, sans chiffre */}
			<div style={{position: 'absolute', left: AXE0, top: 34, width: 436, display: 'flex', justifyContent: 'space-between', opacity: doux(frame, qAnnee - 6, fps, 10)}}>
				{MOIS.map((m, i) => {
					const passe = annee >= i / 11 - 0.001 && frame >= qAnnee;
					return (
						<span key={i} style={{width: 30, textAlign: 'center', font: `600 26px/1 ${INTER}`, color: passe ? (i === 11 ? C.orange : C.ardoise) : C.grisClair}}>
							{m}
						</span>
					);
				})}
			</div>
			{frame >= qAnnee ? <div style={{position: 'absolute', left: curseur - 7, top: 70, width: 14, height: 14, borderRadius: 7, background: C.orange}} /> : null}
			{/* l'axe du zéro */}
			<div style={{position: 'absolute', left: AXE0 - 2, top: 96, width: 4, height: frame >= qPers ? 400 : 130, borderRadius: 2, background: C.ardoise, opacity: 0.8}} />
			{/* elle, qui dit toujours oui */}
			<div style={{position: 'absolute', left: 30, top: LIGNES.oui}}>
				<Picto def={PERSONNE} quand={quand - 30} taille={96} couleur={C.orange} />
			</div>
			<div style={{transformOrigin: `${AXE0}px 0px`, transform: `scaleY(${pousse})`}}>
				<Barre y={LIGNES.oui} long={longOui} couleur={C.orange} />
			</div>
			{frame >= qEnorme ? <Clic quand={qEnorme} /> : null}
			{/* « payer beaucoup d'heures sup » */}
			<Carte quand={qPayer} x={560} y={LIGNES.oui + 96} largeur={346} hauteur={84} depuis="droite" clic>
				<div style={{position: 'absolute', left: 14, top: 10}}>
					<Picto def={PIECE} quand={qPayer + 2} taille={64} />
				</div>
				<div style={{position: 'absolute', left: 92, top: 22, font: `700 36px/1 ${POPPINS}`, color: C.orange, opacity: doux(frame, qHS, fps, 10)}}>Heures sup</div>
			</Carte>
			{/* des personnes moins visibles, au solde négatif */}
			{[LIGNES.a, LIGNES.b].map((y, k) => (
				<React.Fragment key={k}>
					<div style={{position: 'absolute', left: 30, top: y, opacity: ombre, filter: effacees > 0.01 ? `blur(${effacees * 1.6}px)` : undefined}}>
						<Picto def={PERSONNE} quand={qPers + 2 + k * 4} taille={96} />
					</div>
					{frame >= qPers ? (
						<Barre y={y} long={longAutre(k === 0 ? 70 : 44)} couleur={neg > 0.05 ? C.ardoise : C.grisClair} hachee={neg > 0.05}>
							{neg > 0.6 ? <span style={{font: `600 24px/1 ${INTER}`, color: '#fff', opacity: borne((neg - 0.6) * 3), whiteSpace: 'nowrap'}}>Solde négatif</span> : null}
						</Barre>
					) : null}
				</React.Fragment>
			))}
			{frame >= qNeg ? <Clic quand={qNeg} /> : null}
			{/* « moins visibles par vous » */}
			<div style={{position: 'absolute', left: 30, top: 504, display: 'flex', alignItems: 'center', gap: 18, opacity: doux(frame, qVis, fps, 10)}}>
				<Picto def={OEIL} quand={qVis} taille={58} />
				<span style={{...petit, color: C.ardoise, fontWeight: 600}}>Moins visibles par vous</span>
			</div>
			</div>
		</Carte>
	);
};

const SceneSolde: Scene = ({debut}) => {
	const {at} = useTl();
	return (
		<>
			<Titre texte="Solde de|modulation *énorme*." debut={debut} />
			<Compteurs quand={at('cette personne, du coup')} />
		</>
	);
};

const SceneHeuresSup: Scene = ({debut}) => {
	const {at} = useTl();
	return (
		<>
			<Titre texte="Beaucoup|*d'heures sup*." debut={debut} />
			<Compteurs quand={at('cette personne, du coup')} />
		</>
	);
};

// ---- 5. Une personne trop chère, deux fois ------------------------------------------------------------------------
const SceneTropChere: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q2 = at("pour ce qu'elle a vraiment fait");
	const neg = ressort(frame, q2 + 8, fps, 140, 12);
	return (
		<>
			<Titre texte="Une personne|*trop chère*." debut={debut} />
			<Carte quand={debut + 2} x={72} y={300} largeur={936} hauteur={260} clic>
				<Pastille n={1} quand={debut + 2} style={{position: 'absolute', left: 30, top: 102}} />
				<div style={{position: 'absolute', left: 110, top: 50}}>
					<Picto def={PERSONNE} quand={debut + 4} taille={160} couleur={C.orange} />
				</div>
				<div style={{position: 'absolute', left: 300, top: 70}}>
					<div style={etiquette}>Heures sup</div>
					<div style={{...petit, marginTop: 10}}>Elle dit tout le temps oui</div>
				</div>
				<div style={{position: 'absolute', right: 40, top: 60, transform: `rotate(${Math.sin((frame - debut) / 10) * 8}deg)`}}>
					<Picto def={PIECE} quand={debut + 10} taille={140} />
				</div>
			</Carte>
			<Carte quand={q2} x={72} y={590} largeur={936} hauteur={260} clic>
				<Pastille n={2} quand={q2} style={{position: 'absolute', left: 30, top: 102}} />
				<div style={{position: 'absolute', left: 110, top: 50, opacity: 0.4}}>
					<Picto def={PERSONNE} quand={q2 + 2} taille={160} />
				</div>
				<div style={{position: 'absolute', left: 300, top: 52}}>
					<div style={{...etiquette, fontSize: 42}}>Pour ce qu'elle a<br />vraiment fait</div>
				</div>
				<div style={{position: 'absolute', right: 40, top: 106, width: 150, height: 48}}>
					<div
						style={{
							position: 'absolute',
							right: 0,
							top: 0,
							height: 48,
							width: 150 * neg,
							borderRadius: 12,
							background: `repeating-linear-gradient(135deg, ${C.ardoise} 0 10px, #475569 10px 20px)`,
						}}
					/>
					<div style={{position: 'absolute', right: -4, top: -10, width: 4, height: 68, background: C.ardoise, borderRadius: 2}} />
				</div>
			</Carte>
		</>
	);
};

// ---- 6. Trois agences, la planification, la modulation ------------------------------------------------------------
const Balance: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const trace = doux(frame, quand, fps, 12);
	const bascule = ressort(frame, quand + 6, fps, 110, 7);
	const respire = frame > quand + 40 ? Math.sin(((frame - quand - 40) / fps) * Math.PI) * 2.5 : 0;
	const a = ((-15 * bascule + respire) * Math.PI) / 180;
	const bout = (s: number) => [50 + s * 38 * Math.cos(a), 34 + s * 38 * Math.sin(a)];
	const [gx, gy] = bout(-1);
	const [dx, dy] = bout(1);
	const plateau = (x: number, y: number) => `M ${x} ${y} L ${x} ${y + 16} M ${x - 15} ${y + 16} L ${x + 15} ${y + 16} Q ${x} ${y + 30} ${x - 15} ${y + 16}`;
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible', opacity: trace}}>
			<path d="M 50 34 L 50 90 M 32 90 L 68 90" fill="none" stroke={C.ardoise} strokeWidth={4.5} strokeLinecap="round" />
			<path d={`M ${gx} ${gy} L ${dx} ${dy}`} fill="none" stroke={C.ardoise} strokeWidth={4.5} strokeLinecap="round" />
			<path d={plateau(gx, gy)} fill="none" stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
			<path d={plateau(dx, dy)} fill="none" stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
			<circle cx={50} cy={34} r={4.5} fill={C.ardoise} />
			{/* à gauche, elle (orange, lourde) ; à droite, les autres */}
			<circle cx={gx} cy={gy + 9} r={7} fill={C.orange} opacity={borne(bascule * 2)} />
			<circle cx={dx} cy={dy + 11} r={4.5} fill={C.grisClair} opacity={borne(bascule * 2)} />
		</svg>
	);
};

/** « pas celle qui travaille le mieux » : l'étoile. */
const ETOILE: DefPicto = {traits: [], accents: ['M 50 8 L 61 38 L 93 38 L 67 57 L 77 88 L 50 69 L 23 88 L 33 57 L 7 38 L 39 38 Z']};

const SceneAgences: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const qAgences = at('ça a arrivé');
	const qTravail = at('avec qui on a travaillé');
	const qPlanif = at('la partie planification');
	const qModul = at('Justement sur');
	const lien = avance(frame, qTravail, qTravail + 14);
	const trait = (x: number) => (
		<line
			x1={x}
			y1={552}
			x2={x}
			y2={552 + 74 * lien}
			stroke={C.orange}
			strokeWidth={6}
			strokeLinecap="round"
			strokeDasharray={lien < 1 ? undefined : '12 10'}
			strokeDashoffset={lien < 1 ? undefined : -(frame - qTravail - 14) * 1.4}
		/>
	);
	return (
		<>
			<Titre texte="Sur la partie|*planification*." debut={debut} />
			{/* « avec qui on a travaillé » : les traits orange qui relient l'agence à la planification et à la modulation */}
			{frame >= qTravail ? (
				<svg width={1080} height={960} style={{position: 'absolute', inset: 0}}>
					{trait(294)}
					{trait(774)}
				</svg>
			) : null}
			<Carte quand={qAgences} x={72} y={300} largeur={936} hauteur={250} clic>
				<div style={{position: 'absolute', left: 44, top: 30}}>
					<Picto def={AGENCE} quand={qAgences + 2} taille={190} />
				</div>
				<div style={{position: 'absolute', left: 270, top: 70, ...etiquette, fontSize: 46}}>
					Agences
					<br />
					d'aide à domicile
				</div>
			</Carte>
			<Carte quand={qPlanif} x={72} y={628} largeur={444} hauteur={250}>
				<div style={{position: 'absolute', left: 24, top: 50}}>
					<Picto def={PLANNING} quand={qPlanif + 2} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 96, ...etiquette, fontSize: 36}}>Planification</div>
			</Carte>
			<Carte quand={qModul} x={540} y={628} largeur={468} hauteur={250}>
				<div style={{position: 'absolute', left: 22, top: 50}}>
					<Balance quand={qModul + 2} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 204, top: 96, ...etiquette, fontSize: 38}}>Modulation</div>
			</Carte>
		</>
	);
};

// ---- 7. La phrase forte : pas celle qui travaille le mieux, mais celle qu'elle connaissait le plus -------------------
const SceneConnaissait: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qPers = at('elle choisissait les personnes');
	const qPas = at('pas celle qui travaille le mieux');
	const qMais = at("mais celle qu'elle connaissait le plus");
	const ecartee = doux(frame, qPas + 20, fps, 14);
	const choisie = ressort(frame, qMais + 6, fps, 260, 10);
	const pulse = frame >= qMais + 6 ? 0.5 + 0.5 * Math.sin(((frame - qMais - 6) / fps) * Math.PI * 2) : 0;
	const label = (quand: number, texte: string, couleur: string, opacite = 1) => (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 330,
				textAlign: 'center',
				...etiquette,
				fontSize: 42,
				color: couleur,
				opacity: doux(frame, quand, fps, 10) * opacite,
				transform: `translateY(${(1 - doux(frame, quand, fps, 10)) * 16}px)`,
			}}
		>
			{texte}
		</div>
	);
	return (
		<>
			<Titre texte="Celle qu'elle|*connaissait le plus*." debut={debut} taille={76} />
			<Carte quand={qPers} x={72} y={310} largeur={936} hauteur={440}>
				<div style={{position: 'absolute', left: 467, top: 50, width: 3, height: 340, background: C.ligne}} />
				{/* à gauche : celle qui travaille le mieux, l'étoile, puis écartée */}
				<div style={{position: 'absolute', left: 0, top: 0, width: 468, height: 480}}>
					<div style={{position: 'absolute', left: 134, top: 60, opacity: 1 - 0.55 * ecartee}}>
						<Picto def={PERSONNE} quand={qPers + 2} taille={200} />
						<div style={{position: 'absolute', left: 150, top: -6}}>
							<Picto def={ETOILE} quand={qPas} taille={70} />
						</div>
					</div>
					{label(qPas, 'Travaille le mieux', C.ardoise, 1 - 0.55 * ecartee)}
				</div>
				{/* à droite : celle qu'elle connaissait le plus, choisie */}
				<div style={{position: 'absolute', left: 468, top: 0, width: 468, height: 480}}>
					<div style={{position: 'absolute', left: 134, top: 60, transform: `scale(${1 + 0.04 * pulse})`}}>
						<Picto def={PERSONNE} quand={qPers + 6} taille={200} couleur={C.orange} />
						{frame >= qMais + 6 ? (
							<div
								style={{
									position: 'absolute',
									left: 150,
									top: -6,
									width: 64,
									height: 64,
									borderRadius: 32,
									background: C.orange,
									transform: `scale(${choisie})`,
									boxShadow: '0 6px 14px rgba(246,116,43,.35)',
								}}
							>
								<svg viewBox="0 0 64 64" width={64} height={64}>
									<path d="M 18 33 L 28 43 L 47 22" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							</div>
						) : null}
					</div>
					{label(qMais, 'Connaissait le plus', C.orange)}
				</div>
				{frame >= qMais + 6 ? <Clic quand={qMais + 6} /> : null}
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'toujours-oui',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'Oui, typiquement', Scene: ScenePlanning},
		{debut: 'Mais fondamentalement', Scene: SceneSolde},
		{debut: 'Du coup, vous lui payez', Scene: SceneHeuresSup},
		{debut: 'et vous payez une personne trop chère pour', Scene: SceneTropChere},
		{debut: 'Et typiquement', Scene: SceneAgences},
		{debut: "Aujourd'hui, elle choisissait", Scene: SceneConnaissait},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
