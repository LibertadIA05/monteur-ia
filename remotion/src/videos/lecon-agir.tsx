// « La plus grande leçon : agir » : interview au studio, rush DJI 0011 de 324,5 à 402,0 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/lecon-agir/guide.json. Chiffre à l'écran : le seul « 12 » de la question, dit dans le clip.
// Pas de cerveau dessiné (ligne rouge du guide) : « retourné » est un sablier qu'on retourne.
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

// ---- formes (viewBox 100 x 100) ------------------------------------------------------------------------------------
const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
	const [x0, y0] = pt(cx, cy, r, a0);
	const [x1, y1] = pt(cx, cy, r, a1);
	return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
/** Pointe de flèche au bout d'un arc (sens = 1 : angles croissants, -1 : décroissants). */
const pointe = (cx: number, cy: number, r: number, a: number, sens: number) => {
	const [ex, ey] = pt(cx, cy, r, a);
	const rad = (a * Math.PI) / 180;
	const tx = -Math.sin(rad) * sens;
	const ty = Math.cos(rad) * sens;
	const nx = Math.cos(rad);
	const ny = Math.sin(rad);
	const f = (x: number) => x.toFixed(2);
	return `M ${f(ex - 12 * tx + 9 * nx)} ${f(ey - 12 * ty + 9 * ny)} L ${f(ex)} ${f(ey)} L ${f(ex - 12 * tx - 9 * nx)} ${f(ey - 12 * ty - 9 * ny)}`;
};
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « une rétrospective » : une horloge dont la flèche tourne à rebours. */
const RETRO: DefPicto = {traits: [arc(50, 50, 36, -25, -312), 'M 50 30 L 50 50 L 63 59'], accents: [pointe(50, 50, 36, -312, -1)]};
/** « on vit » : une personne. */
const PERSONNE: DefPicto = {traits: [cercle(50, 28, 13), buste(50, 28, 13, 24, 92)]};
/** « la vie de tout le monde » : trois personnes. */
const TOUT_LE_MONDE: DefPicto = {
	traits: [cercle(19, 44, 8), buste(19, 44, 8, 13, 88), cercle(81, 44, 8), buste(81, 44, 8, 13, 88), cercle(50, 32, 11), buste(50, 32, 11, 19, 88)],
};
/** « tout ce qui va se passer » : la flèche du temps, des moments à venir. */
const A_VENIR: DefPicto = {traits: ['M 8 50 L 88 50', 'M 76 38 L 90 50 L 76 62'], pleins: [cercle(26, 50, 5.5), cercle(46, 50, 5.5), cercle(66, 50, 5.5)]};
/** « toute la Terre entière » : le globe. */
const TERRE: DefPicto = {
	traits: [cercle(50, 50, 38), 'M 50 12 C 27 28 27 72 50 88', 'M 50 12 C 73 28 73 72 50 88', 'M 12 50 L 88 50', 'M 19 31 C 36 37 64 37 81 31', 'M 19 69 C 36 63 64 63 81 69'],
};
/** « il faut agir » : la flèche qui avance. */
const AGIR: DefPicto = {traits: ['M 10 50 L 82 50', 'M 10 30 L 32 30', 'M 10 70 L 32 70'], accents: ['M 60 28 L 84 50 L 60 72']};
/** « réfléchir » : la bulle de pensée. */
const PENSEE: DefPicto = {
	traits: ['M 30 62 C 14 62 12 42 27 39 C 26 24 44 18 52 28 C 60 17 80 22 77 38 C 92 40 90 62 74 62 Z', cercle(27, 75, 5), cercle(17, 88, 3)],
	pleins: [cercle(39, 45, 4.5), cercle(52, 45, 4.5), cercle(65, 45, 4.5)],
};
/** « réfléchir sur ce qu'on a fait » : les résultats en barres. */
const RESULTATS: DefPicto = {
	traits: ['M 12 8 L 12 88 L 94 88', rectArrondi(22, 62, 14, 26, 3), rectArrondi(44, 48, 14, 40, 3), rectArrondi(66, 30, 14, 58, 3)],
	accents: ['M 29 52 L 51 38 L 73 20'],
};
const LOUPE: DefPicto = {traits: [cercle(40, 40, 22), 'M 56 56 L 82 82']};
const CASE: DefPicto = {traits: [rectArrondi(10, 10, 80, 80, 16)], accents: ['M 28 52 L 44 68 L 74 34']};

// ---- le sablier qu'on retourne -------------------------------------------------------------------------------------
const murGauche = (y: number) => 30 + 15 * Math.pow(Math.max(0, y - 8) / 42, 1.8); // paroi du haut, y de 8 à 50
const sableHaut = (niveau: number) => {
	const pas = 8;
	const g: string[] = [];
	const d: string[] = [];
	for (let k = 0; k <= pas; k++) {
		const y = niveau + ((48.5 - niveau) * k) / pas;
		g.push(`${(murGauche(y) + 3.5).toFixed(2)} ${y.toFixed(2)}`);
		d.push(`${(100 - murGauche(y) - 3.5).toFixed(2)} ${y.toFixed(2)}`);
	}
	return `M ${g.join(' L ')} L ${d.reverse().join(' L ')} Z`;
};
const SABLIER: DefPicto = {
	traits: ['M 22 8 L 78 8', 'M 22 92 L 78 92', 'M 30 8 C 30 36 45 42 45 50 C 45 58 30 64 30 92', 'M 70 8 C 70 36 55 42 55 50 C 55 58 70 64 70 92'],
};

/** Avant « retourné » : le sable est en bas ; le sablier fait un demi-tour (ressort), puis le sable coule. */
const Sablier: React.FC<{quand: number; retourne: number; taille: number}> = ({quand, retourne, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	// demi-tour avec un léger dépassement, qui finit pile à 180° : le sablier retourné est identique au sablier droit
	const tour = avance(frame, retourne, retourne + 16, Easing.out(Easing.back(1.6)));
	const coule = frame >= retourne + 16;
	const p = coule ? avance(frame, retourne + 16, retourne + 16 + 7 * fps, Easing.linear) : 0;
	const sable = interpolateOpacite(frame, quand + 16, quand + 26);
	const haut = 14 + (46 - 14) * p;
	const tas = 26 * p;
	return (
		<div style={{position: 'relative', width: taille, height: taille, transform: coule ? undefined : `rotate(${180 * tour}deg)`}}>
			<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', overflow: 'visible'}}>
				<g opacity={sable}>
					{coule ? (
						<>
							<path d={sableHaut(haut)} fill={C.orange} />
							<path d={`M 34 88.5 Q 50 ${88.5 - 2 * tas} 66 88.5 Z`} fill={C.orange} />
							{p < 1 ? <line x1={50} y1={49} x2={50} y2={88.5 - tas} stroke={C.orange} strokeWidth={2.2} strokeDasharray="3 2.5" strokeDashoffset={-frame * 1.2} /> : null}
						</>
					) : (
						<path d={sableHaut(14)} fill={C.orange} transform="rotate(180 50 50)" />
					)}
				</g>
			</svg>
			<Picto def={SABLIER} quand={quand} taille={taille} style={{position: 'absolute'}} />
		</div>
	);
};
const interpolateOpacite = (frame: number, a: number, b: number) => borne((frame - a) / Math.max(1, b - a));

// ---- 1. La question (titre dès l'image 0) --------------------------------------------------------------------------
const SceneQuestion: Scene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qRetro = at('rétrospective');
	const qMois = at('12 derniers mois');
	const qLecons = at('plus grandes leçons que tu');
	const rebours = -360 * avance(frame, qRetro + 8, qRetro + 44) - 25 * avance(frame, qMois, qMois + 30);
	const marquees = [8]; // une seule marque : « il y en a une » (pas de « 3 leçons » lu dans la frise)
	return (
		<>
			<Question de="Et si tu fais" a="tu as apprises" taille={60} />
			<Carte quand={qRetro - 2} x={72} y={640} largeur={936} hauteur={250} clic>
				<div style={{position: 'absolute', left: 34, top: 40, width: 170, height: 170, transform: `rotate(${rebours}deg)`}}>
					<Picto def={RETRO} quand={qRetro} taille={170} />
				</div>
				{Array.from({length: 12}, (_, i) => {
					const q = qMois + (11 - i) * 2;
					const s = ressort(frame, q, fps, 260, 12);
					const marque = marquees.includes(i) ? ressort(frame, qLecons + marquees.indexOf(i) * 5, fps, 260, 10) : 0;
					if (frame < q) {
						return null;
					}
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: 240 + i * 55,
								top: 62,
								width: 45,
								height: 72,
								borderRadius: 10,
								border: `3px solid ${marque > 0.05 ? C.orange : C.ligne}`,
								background: marque > 0.05 ? C.orange : '#fff',
								transform: `translateY(${(1 - s) * 30}px) scale(${0.6 + 0.4 * s + 0.12 * Math.sin(Math.PI * borne(marque))})`,
								opacity: borne(s * 1.5),
							}}
						/>
					);
				})}
				<div style={{position: 'absolute', left: 240, top: 160, ...petit, opacity: doux(frame, qMois + 6, fps, 12)}}>Les 12 derniers mois</div>
			</Carte>
		</>
	);
};

// ---- 2. Une leçon qui l'a retourné ---------------------------------------------------------------------------------
const SceneLecon: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qPense = at('je pense sincèrement');
	const qUne = at('il y en a une');
	const qRetourne = at('retourné');
	const t1 = doux(frame, qUne, fps, 12);
	const t2 = doux(frame, qRetourne - 4, fps, 12);
	return (
		<>
			<Titre texte="Les plus grandes|*leçons*." debut={debut} />
			<Carte quand={qPense} x={72} y={330} largeur={936} hauteur={520}>
				<div style={{position: 'absolute', left: 50, top: 70, width: 380, height: 380}}>
					<Sablier quand={qPense + 2} retourne={qRetourne} taille={380} />
				</div>
				<div style={{position: 'absolute', left: 470, top: 120, right: 30}}>
					<div style={{...etiquette, fontSize: 54, opacity: t1, transform: `translateY(${(1 - t1) * 18}px)`}}>
						Il y en a <span style={{color: C.orange}}>une</span>
					</div>
					<div style={{...etiquette, fontSize: 44, color: C.gris, marginTop: 34, opacity: t2, transform: `translateY(${(1 - t2) * 18}px)`}}>
						qui m'a vraiment
						<br />
						<span style={{color: C.ardoise, fontSize: 54}}>retourné</span>
					</div>
				</div>
			</Carte>
			{frame >= qRetourne ? <Clic quand={qRetourne} /> : null}
		</>
	);
};

// ---- 3. Une infime portion : la frise ------------------------------------------------------------------------------
const FRISE = {x0: 56, x1: 876, y: 250, droite: 836, large: 640, minuscule: 9};

const SceneFrise: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qVit = at('on vit une');
	const qInfime = at('infime portion');
	const qTerre = at('toute la Terre');
	const recul = avance(frame, qInfime + 2, qInfime + 40, Easing.bezier(0.5, 0, 0.2, 1));
	const largeur = FRISE.large * Math.pow(FRISE.minuscule / FRISE.large, recul);
	const echelle = largeur / FRISE.large;
	const gauche = FRISE.droite - largeur;
	const axe = avance(frame, qVit + 2, qVit + 16);
	// graduations du temps : elles se resserrent quand la frise recule, puis se regroupent par cinq
	let pas = 160 * echelle;
	while (pas < 16) {
		pas *= 5;
	}
	const traits: number[] = [];
	for (let k = 1; k < 400 && FRISE.droite - k * pas > FRISE.x0; k++) {
		traits.push(FRISE.droite - k * pas);
	}
	const vie = ressort(frame, qVit + 6, fps, 200, 13);
	const etiq = doux(frame, qVit + 8, fps, 12);
	const terre = doux(frame, qTerre + 4, fps, 12);
	const centre = gauche + largeur / 2;
	const pouls = frame >= qInfime + 40 ? (frame - qInfime - 40) % 30 : -1;
	return (
		<>
			<Titre texte="Une *infime* portion." debut={debut} />
			<Carte quand={qVit} x={72} y={240} largeur={936} hauteur={460} clic>
				<svg width={936} height={460} style={{position: 'absolute', inset: 0}}>
					<line x1={FRISE.x1 - (FRISE.x1 - FRISE.x0) * axe} y1={FRISE.y} x2={FRISE.x1} y2={FRISE.y} stroke={C.ardoise} strokeWidth={5} strokeLinecap="round" />
					{axe >= 1
						? traits.map((x, k) => (
								<line key={k} x1={x} y1={FRISE.y - ((k + 1) % 5 === 0 ? 16 : 9)} x2={x} y2={FRISE.y + ((k + 1) % 5 === 0 ? 16 : 9)} stroke={C.grisClair} strokeWidth={3} strokeLinecap="round" />
							))
						: null}
					{frame >= qVit + 6 ? (
						<rect x={gauche} y={FRISE.y - 14} width={Math.max(largeur * vie, 9)} height={28} rx={14} fill={C.orange} />
					) : null}
					{pouls >= 0 ? <circle cx={centre} cy={FRISE.y} r={14 + pouls * 1.3} fill="none" stroke={C.orange} strokeWidth={4} opacity={1 - pouls / 30} /> : null}
				</svg>
				{/* la personne et son étiquette suivent la vie qui rapetisse */}
				<div style={{position: 'absolute', left: centre - 60, top: FRISE.y - 190, width: 120, textAlign: 'center'}}>
					<Picto def={PERSONNE} quand={qVit + 4} taille={110} />
				</div>
				<div style={{position: 'absolute', left: Math.min(centre, 790) - 130, width: 260, top: FRISE.y + 34, textAlign: 'center', ...etiquette, fontSize: 40, opacity: etiq}}>
					Une vie
				</div>
				<div style={{position: 'absolute', left: FRISE.x0 - 4, top: FRISE.y - 176}}>
					<Picto def={TERRE} quand={qTerre} taille={130} />
				</div>
				<div style={{position: 'absolute', left: FRISE.x0, top: FRISE.y + 100, width: 600, ...etiquette, fontSize: 40, opacity: terre, transform: `translateY(${(1 - terre) * 14}px)`}}>
					Toute la <span style={{color: C.orange}}>Terre</span> entière
				</div>
			</Carte>
		</>
	);
};

// ---- 4. Chaque action, un impact énorme ? -------------------------------------------------------------------------
const SceneImpact: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qAction = at('chaque action');
	const qImpact = at('impact énorme');
	const q1 = at('sur notre vie');
	const q2 = at('sur la vie de tout');
	const q3 = at('sur tout ce qui');
	const goutte = ressort(frame, qAction + 4, fps, 260, 10);
	const ampleur = 110 + 70 * avance(frame, q1, q1 + 12) + 70 * avance(frame, q2, q2 + 12) + 90 * avance(frame, q3, q3 + 12);
	const ondes = frame >= qImpact ? [0, 1, 2, 3] : [];
	const ligne = (n: number, quand: number, y: number, def: DefPicto, texte: React.ReactNode) => (
		<Carte quand={quand} x={496} y={y} largeur={512} hauteur={178} clic depuis="droite">
			<Pastille n={n} quand={quand} style={{position: 'absolute', left: 22, top: 61}} />
			<div style={{position: 'absolute', left: 90, top: 41}}>
				<Picto def={def} quand={quand + 1} taille={96} duree={8} />
			</div>
			<div style={{position: 'absolute', left: 206, right: 16, top: 0, bottom: 0, display: 'flex', alignItems: 'center', ...etiquette, fontSize: 36}}>{texte}</div>
		</Carte>
	);
	const t1 = doux(frame, qAction + 2, fps, 12);
	const t2 = doux(frame, qImpact + 2, fps, 12);
	return (
		<>
			<Titre texte="On croit que|*chaque action*…" debut={debut} />
			<Carte quand={qAction} x={72} y={310} largeur={400} hauteur={580}>
				<svg width={400} height={580} style={{position: 'absolute', inset: 0}}>
					{ondes.map((k) => {
						const periode = 40;
						const age = (frame - qImpact + k * (periode / 4)) % periode;
						const r = 20 + (age / periode) * ampleur;
						return <circle key={k} cx={200} cy={300} r={r} fill="none" stroke={C.orange} strokeWidth={5} opacity={0.75 * (1 - age / periode)} />;
					})}
					{frame >= qAction + 4 ? <circle cx={200} cy={300} r={20 * goutte} fill={C.orange} /> : null}
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', ...etiquette, fontSize: 40, opacity: t1}}>Chaque action</div>
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', ...etiquette, fontSize: 40, opacity: t2}}>
					Un impact <span style={{color: C.orange}}>énorme</span>
				</div>
			</Carte>
			{ligne(1, q1, 310, PERSONNE, 'Notre vie')}
			{ligne(2, q2, 511, TOUT_LE_MONDE, <span>La vie de tout le monde</span>)}
			{ligne(3, q3, 712, A_VENIR, <span>Tout ce qui va se passer</span>)}
		</>
	);
};

// ---- 5. Il faut agir : réfléchir un peu, agir beaucoup -------------------------------------------------------------
const BARRE_X = 440; // à droite du mot « Réfléchir »
const Barre: React.FC<{quand: number; largeur: number; couleur: string; y: number}> = ({quand, largeur, couleur, y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 120, 15);
	if (frame < quand) {
		return null;
	}
	return <div style={{position: 'absolute', left: BARRE_X, top: y, height: 46, width: Math.max(0, largeur * s), borderRadius: 23, background: couleur}} />;
};

const SceneAgir: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qChoses = at('faire des choses');
	const qAgir = at('il faut agir');
	const qReflechir = at('Réfléchir un petit peu');
	const qPlus = at('beaucoup plus agir');
	const qQue = at('que réfléchir');
	const grand = avance(frame, qPlus, qPlus + 14, Easing.out(Easing.back(1.6)));
	const largeurAgir = 200 + 260 * grand;
	const tasse = 1 - 0.25 * avance(frame, qQue, qQue + 10);
	const texteAvant = doux(frame, qReflechir + 6, fps, 12);
	const textePlus = doux(frame, qPlus + 6, fps, 12);
	return (
		<>
			<Titre texte="Il faut *agir*." debut={debut} />
			<Carte quand={qChoses - 2} x={72} y={240} largeur={936} hauteur={210}>
				<div style={{position: 'absolute', left: 40, top: 52, ...etiquette, fontSize: 48}}>
					Faire
					<br />
					des choses
				</div>
				{[0, 1, 2].map((k) => (
					<div key={k} style={{position: 'absolute', left: 520 + k * 130, top: 50}}>
						<Picto def={CASE} quand={qChoses + 2 + k * 6} taille={110} duree={10} />
					</div>
				))}
			</Carte>
			<Carte quand={qAgir} x={72} y={474} largeur={936} hauteur={420} clic>
				<div style={{position: 'absolute', left: 34, top: 46}}>
					<Picto def={AGIR} quand={qAgir + 2} taille={100} />
				</div>
				<div style={{position: 'absolute', left: 150, top: 64, ...etiquette, fontSize: 52}}>Agir</div>
				<Barre quand={qAgir + 6} largeur={largeurAgir} couleur={C.orange} y={70} />
				<div style={{position: 'absolute', left: BARRE_X, top: 130, ...petit, opacity: textePlus}}>Beaucoup plus</div>
				{frame >= qReflechir ? (
					<>
						<div style={{position: 'absolute', left: 34, top: 236}}>
							<Picto def={PENSEE} quand={qReflechir} taille={100} />
						</div>
						<div style={{position: 'absolute', left: 150, top: 256, ...etiquette, fontSize: 52, opacity: doux(frame, qReflechir + 2, fps, 12)}}>Réfléchir</div>
						<div style={{position: 'absolute', left: 0, top: 0, width: 936, height: 420, transformOrigin: `${BARRE_X}px 285px`, transform: `scaleX(${tasse})`}}>
							<Barre quand={qReflechir + 6} largeur={130} couleur={C.grisClair} y={262} />
						</div>
						<div style={{position: 'absolute', left: BARRE_X, top: 322, ...petit, opacity: texteAvant}}>Un petit peu, avant</div>
					</>
				) : null}
			</Carte>
			{frame >= qPlus ? <Clic quand={qPlus} /> : null}
		</>
	);
};

// ---- 6. C'est en agissant : réfléchir sur ce qu'on a fait, les bonnes questions ------------------------------------
const Bulle: React.FC<{quand: number; y: number; children: React.ReactNode}> = ({quand, y, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 200, 13);
	if (frame < quand) {
		return null;
	}
	return (
		<div
			style={{
				position: 'absolute',
				left: 36,
				right: 36,
				top: y,
				padding: '22px 30px',
				borderRadius: 24,
				background: '#F1F5F9',
				...etiquette,
				fontSize: 38,
				opacity: borne(s * 1.6),
				transformOrigin: '0 50%',
				transform: `translateY(${(1 - s) * 24}px) scale(${0.94 + 0.06 * s})`,
			}}
		>
			{children}
		</div>
	);
};

/** Étiquette (pas une citation) : carte bordée, trait orange à gauche, un repère « ? » ; fidèle à l'idée, pas au mot à mot. */
const EtiquetteIdee: React.FC<{quand: number; y: number; children: React.ReactNode}> = ({quand, y, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 200, 13);
	const trait = avance(frame, quand + 4, quand + 16);
	if (frame < quand) {
		return null;
	}
	return (
		<div
			style={{
				position: 'absolute',
				left: 36,
				right: 36,
				top: y,
				height: 92,
				borderRadius: 20,
				border: `3px solid ${C.ligne}`,
				background: '#fff',
				overflow: 'hidden',
				opacity: borne(s * 1.6),
				transformOrigin: '0 50%',
				transform: `translateX(${(1 - s) * 40}px) scale(${0.94 + 0.06 * s})`,
			}}
		>
			<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: C.orange, transformOrigin: '50% 0', transform: `scaleY(${trait})`}} />
			<div style={{position: 'absolute', left: 34, top: 20, width: 48, height: 48, borderRadius: 24, border: `4px solid ${C.ardoise}`, boxSizing: 'border-box', textAlign: 'center', font: `700 28px/40px ${POPPINS}`, color: C.ardoise}}>?</div>
			<div style={{position: 'absolute', left: 104, top: 0, bottom: 0, display: 'flex', alignItems: 'center', ...etiquette, fontSize: 40}}>{children}</div>
		</div>
	);
};

const SceneBoucle: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qAgissant = at('en agissant');
	const qSur = at("réfléchir sur ce qu'on a fait");
	const qQuestions = at('les bonnes questions');
	const qOk = at("ok j'ai fait ça comme ça");
	const qMarche = at("qu'est-ce qu'il y a de mal marché");
	const fleche = avance(frame, qSur - 2, qSur + 10);
	const balaye = frame - qSur - 10;
	const loupeX = balaye > 0 ? 30 + 70 * (0.5 - 0.5 * Math.cos(balaye / 14)) : 30;
	const loupeY = balaye > 0 ? 40 - 22 * (0.5 - 0.5 * Math.cos(balaye / 14)) : 40;
	return (
		<>
			<Titre texte="C'est *en agissant*…" debut={debut} />
			<Carte quand={qAgissant} x={72} y={240} largeur={300} hauteur={250}>
				<div style={{position: 'absolute', left: 85, top: 30}}>
					<Picto def={AGIR} quand={qAgissant + 2} taille={130} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 172, textAlign: 'center', ...etiquette, fontSize: 42}}>Agir</div>
			</Carte>
			<svg width={1080} height={960} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
				<path d={`M 378 365 L ${378 + 36 * fleche} 365`} stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
				{fleche > 0.9 ? <path d="M 402 353 L 414 365 L 402 377" fill="none" stroke={C.orange} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /> : null}
			</svg>
			<Carte quand={qSur} x={420} y={240} largeur={588} hauteur={250} clic depuis="droite">
				<div style={{position: 'absolute', left: 26, top: 36}}>
					<Picto def={RESULTATS} quand={qSur + 2} taille={180} />
				</div>
				{frame >= qSur + 10 ? (
					<div style={{position: 'absolute', left: 26 + loupeX * 1.8 - 72, top: 36 + loupeY * 1.8 - 72}}>
						<Picto def={LOUPE} quand={qSur + 10} taille={130} duree={10} epaisseur={6} />
					</div>
				) : null}
				<div style={{position: 'absolute', left: 236, right: 18, top: 0, bottom: 0, display: 'flex', alignItems: 'center', ...etiquette, fontSize: 38}}>
					<span>
						Réfléchir sur
						<br />
						ce qu'on a fait
					</span>
				</div>
			</Carte>
			<Carte quand={qQuestions} x={72} y={520} largeur={936} hauteur={372}>
				<div style={{position: 'absolute', left: 36, top: 28, ...etiquette, fontSize: 42}}>
					Se poser les bonnes <span style={{color: C.orange}}>questions</span>
				</div>
				<Bulle quand={qOk} y={112}>Ok, j'ai fait ça comme ça.</Bulle>
				<EtiquetteIdee quand={qMarche} y={232}>Ce qui a mal marché</EtiquetteIdee>
			</Carte>
			{frame >= qMarche ? <Clic quand={qMarche} /> : null}
		</>
	);
};

export const video: Video = {
	id: 'lecon-agir',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: "Les plus grandes leçons que j'ai", Scene: SceneLecon},
		{debut: "Aujourd'hui on vit", Scene: SceneFrise},
		{debut: 'on croit que chaque action', Scene: SceneImpact},
		{debut: "Aujourd'hui il faut faire", Scene: SceneAgir},
		{debut: "Et c'est en agissant", Scene: SceneBoucle},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
