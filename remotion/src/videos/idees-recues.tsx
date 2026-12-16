// « Ce qu'on entend sur l'IA » (les idées reçues) : interview au studio, rush DJI 0010 de 287,5 à 341,0 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/idees-recues/guide.json. Aucun chiffre à l'écran (Martin n'en dit aucun) ; les pastilles
// numérotent sa liste. Textes affichés : ses mots seulement.
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE, COEUR, MERE} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 40px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5, whiteSpace: 'nowrap'};
const petit: React.CSSProperties = {font: `500 28px/1.25 ${INTER}`, color: C.gris, whiteSpace: 'nowrap'};

// ---- pictogrammes dessinés d'après ses phrases (viewBox 100 x 100) -------------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « Je comprends le dirigeant » : le dirigeant à son bureau. */
const DIRIGEANT: DefPicto = {
	traits: [cercle(50, 26, 12), buste(50, 26, 12, 24, 70), 'M 8 70 L 92 70', 'M 18 70 L 18 94', 'M 82 70 L 82 94'],
	accents: ['M 50 45 L 46.5 53 L 50 64 L 53.5 53 Z'],
};

/** « Il faut savoir s'y connaître sur le bout des doigts » : la main, l'index levé. */
const MAIN: DefPicto = {
	traits: [
		'M 40 54 L 40 18 C 40 9 52 9 52 18 L 52 48',
		'M 52 46 C 52 39 62 39 62 46 L 62 51',
		'M 62 49 C 62 42 72 42 72 49 L 72 55',
		'M 72 53 C 72 47 81 47 81 54 L 81 68 C 81 84 72 93 58 93 L 52 93 C 41 93 34 87 30 79 L 20 61 C 17 55 25 49 30 55 L 40 66 L 40 54',
	],
};

/** « ce n'est pas fait pour moi » : la petite agence (la grande tour, en gris, dans la scène). */
const PETITE_AGENCE: DefPicto = {
	traits: ['M 6 70 L 28 52 L 50 70', 'M 12 65 L 12 92 L 44 92 L 44 65', 'M 23 92 L 23 79 L 33 79 L 33 92'],
};

/** « des grandes boîtes » : la tour (ses fenêtres s'allument dans la scène). */
const TOUR: DefPicto = {
	traits: [rectArrondi(27, 6, 46, 88, 3), 'M 43 94 L 43 80 L 57 80 L 57 94'],
};

// ---- petits mouvements ------------------------------------------------------------------------------------------

/** Un point d'interrogation orange dans une bulle, qui flotte. */
const Interrogation: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 240, 11);
	if (frame < quand) {
		return null;
	}
	const k = frame - quand;
	return (
		<div
			style={{
				width: taille,
				height: taille,
				borderRadius: taille / 2,
				background: C.orange,
				color: '#fff',
				font: `700 ${taille * 0.66}px/${taille}px ${POPPINS}`,
				textAlign: 'center',
				boxShadow: '0 10px 24px rgba(246,116,43,.35)',
				transform: `translateY(${Math.sin(k / 10) * 6}px) rotate(${Math.sin(k / 13) * 8}deg) scale(${s})`,
			}}
		>
			?
		</div>
	);
};

/** Bulle de pensée : trois ronds qui montent vers la bulle, puis le point d'interrogation. */
const BullePensee: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const rond = (k: number, x: number, y: number, d: number) => {
		const s = ressort(frame, quand + k * 3, fps, 260, 12);
		return <div key={k} style={{position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: d / 2, background: '#fff', boxShadow: C.ombre, transform: `scale(${s})`}} />;
	};
	const s = ressort(frame, quand + 6, fps, 200, 12);
	const k = frame - quand;
	return (
		<>
			{rond(0, 0, 250, 26)}
			{rond(1, 30, 200, 38)}
			<div
				style={{
					position: 'absolute',
					left: 60,
					top: 0,
					width: 250,
					height: 200,
					borderRadius: 100,
					background: '#fff',
					boxShadow: C.ombre,
					transform: `translateY(${Math.sin(k / 12) * 5}px) scale(${s})`,
					opacity: borne(s * 1.6),
				}}
			>
				<div style={{position: 'absolute', left: 125 - 55, top: 100 - 55}}>
					<Interrogation quand={quand + 9} taille={110} />
				</div>
			</div>
		</>
	);
};

/** Pièces qui tombent et s'empilent (« ça coûte très cher »). */
const Pieces: React.FC<{quand: number; taille: number; n?: number}> = ({quand, taille, n = 6}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible'}}>
			{Array.from({length: n}, (_, k) => {
				const q = quand + k * 4;
				if (frame < q) {
					return null;
				}
				const s = ressort(frame, q, fps, 300, 13);
				const y = 82 - k * 12.5;
				const derniere = k === n - 1;
				return (
					<g key={k} style={{transform: `translateY(${(1 - s) * -46}px)`}} opacity={borne(s * 2)}>
						<rect x={22 + (k % 2) * 3} y={y} width={52} height={12} rx={6} fill={derniere ? C.orange : '#fff'} stroke={derniere ? C.orange : C.ardoise} strokeWidth={4} />
					</g>
				);
			})}
		</svg>
	);
};

/** Les fenêtres de la tour qui s'allument une à une (« avec des gros moyens »). */
const ORDRE_FENETRES = [7, 1, 12, 4, 9, 14, 0, 10, 3, 6, 13, 2, 8, 11, 5];
const Fenetres: React.FC<{quand: number; dessin: number; taille: number}> = ({quand, dessin, taille}) => {
	const frame = useCurrentFrame();
	const visible = avance(frame, dessin, dessin + 10);
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{Array.from({length: 15}, (_, i) => {
				const col = i % 3;
				const lig = Math.floor(i / 3);
				const rang = ORDRE_FENETRES.indexOf(i);
				const allume = avance(frame, quand + rang * 2, quand + rang * 2 + 4);
				return (
					<rect
						key={i}
						x={34 + col * 12}
						y={14 + lig * 12}
						width={8}
						height={7}
						rx={1.5}
						fill={allume > 0 ? C.orange : 'none'}
						fillOpacity={allume}
						stroke={C.grisClair}
						strokeWidth={1.6}
						opacity={visible}
					/>
				);
			})}
		</svg>
	);
};

/** Le repère de lieu qui tombe et rebondit (« en Amérique »). */
const Repere: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 280, 9);
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{display: 'inline-block', verticalAlign: '-5px', marginRight: 6, overflow: 'visible', transform: `translateY(${(1 - s) * -30}px)`, opacity: borne(s * 2)}}>
			<path d="M 50 96 C 50 96 20 62 20 40 C 20 22 33 8 50 8 C 67 8 80 22 80 40 C 80 62 50 96 50 96 Z" fill={C.orange} />
			<circle cx={50} cy={40} r={12} fill="#fff" />
		</svg>
	);
};

/** Roue dentée qui tourne (« pour installer quelque chose »). */
const Roue: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 240, 12);
	const pts = Array.from({length: 16}, (_, i) => {
		const a = (i / 16) * Math.PI * 2;
		const r = i % 2 === 0 ? 46 : 34;
		const b = a + Math.PI / 16;
		return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)} ${50 + r * Math.cos(b)},${50 + r * Math.sin(b)}`;
	}).join(' ');
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible', transform: `rotate(${(frame - quand) * 3}deg) scale(${s})`}}>
			<polygon points={pts} fill="#fff" stroke={C.orange} strokeWidth={7} strokeLinejoin="round" />
			<circle cx={50} cy={50} r={13} fill="none" stroke={C.orange} strokeWidth={7} />
		</svg>
	);
};

/** Le bout du doigt qui touche : un anneau orange qui s'ouvre, en boucle. */
const Touche: React.FC<{quand: number; x: number; y: number}> = ({quand, x, y}) => {
	const frame = useCurrentFrame();
	if (frame < quand) {
		return null;
	}
	const k = (frame - quand) % 26;
	return (
		<>
			<div style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: C.orange}} />
			<div style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${C.orange}`, transform: `scale(${1 + k / 8})`, opacity: 1 - k / 26}} />
		</>
	);
};

/** Le cœur entre l'aidant et la personne aidée (« un métier très humain ») : il bat. */
const CoeurBat: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = ressort(frame, quand, fps, 260, 10);
	const bat = 1 + 0.08 * Math.max(0, Math.sin(((frame - quand) / fps) * Math.PI * 2.4));
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<g style={{transformOrigin: '49px 14px', transform: `scale(${s * bat})`}}>
				<path d={COEUR} fill={C.orange} transform="translate(49 14) scale(0.42) translate(-50 -41)" />
			</g>
		</svg>
	);
};

/** La grande tour en gris, en pointillés, derrière la petite agence. */
const TourFantome: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const v = avance(frame, quand, quand + 12);
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<rect x={58} y={8} width={34} height={84} rx={3} fill="none" stroke={C.grisClair} strokeWidth={3.5} strokeDasharray="6 5" opacity={v} />
			{[0, 1, 2, 3].map((r) => (
				<line key={r} x1={66} y1={20 + r * 14} x2={84} y2={20 + r * 14} stroke={C.ligne} strokeWidth={4} strokeLinecap="round" opacity={v} />
			))}
		</svg>
	);
};

// ---- 1. La question (titre dès l'image 0) -------------------------------------------------------------------------
const SceneQuestion: Scene = () => {
	const {at} = useTl();
	const qAgence = at("une agence d'aide à domicile");
	const qSaitPas = at('ne sait pas quoi faire');
	return (
		<>
			<Question de="Martin, tu dirais" a="avec l'IA" />
			<Carte quand={qAgence} x={628} y={640} largeur={380} hauteur={250} clic>
				<div style={{position: 'absolute', left: 30, top: 34}}>
					<Picto def={AGENCE} quand={qAgence + 3} taille={190} />
				</div>
				<div style={{position: 'absolute', left: 236, top: 30}}>
					<Interrogation quand={qSaitPas} taille={100} />
				</div>
			</Carte>
		</>
	);
};

// ---- 2. Je la comprends : le dirigeant qui se pose la question ----------------------------------------------------
const SceneComprends: Scene = ({debut}) => {
	const {at} = useTl();
	const qDirigeant = at('le dirigeant');
	const qQuestion = at('qui se pose');
	return (
		<>
			<Titre texte="Je la *comprends*." debut={debut} />
			<Carte quand={qDirigeant} x={72} y={300} largeur={560} hauteur={580} clic>
				<div style={{position: 'absolute', left: 90, top: 40}}>
					<Picto def={DIRIGEANT} quand={qDirigeant + 2} taille={380} epaisseur={3.6} />
				</div>
				<div style={{position: 'absolute', left: 40, bottom: 34, ...etiquette, fontSize: 46}}>Le dirigeant</div>
			</Carte>
			<div style={{position: 'absolute', left: 660, top: 300}}>
				<BullePensee quand={qQuestion} />
			</div>
		</>
	);
};

// ---- 3. On entend plein de choses : les bulles, puis la liste ------------------------------------------------------
const BULLES = [
	{x: 84, y: 214, w: 300, h: 118, queue: 'g'},
	{x: 640, y: 200, w: 270, h: 112, queue: 'd'},
	{x: 380, y: 372, w: 290, h: 120, queue: 'g'},
	{x: 96, y: 520, w: 250, h: 110, queue: 'd'},
	{x: 700, y: 470, w: 290, h: 120, queue: 'd'},
	{x: 390, y: 640, w: 270, h: 112, queue: 'g'},
	{x: 760, y: 720, w: 230, h: 104, queue: 'd'},
	{x: 110, y: 750, w: 230, h: 104, queue: 'g'},
];

const Bulles: React.FC<{quand: number; sortie: number}> = ({quand, sortie}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<>
			{BULLES.map((b, k) => {
				const q = quand + k * 3;
				if (frame < q) {
					return null;
				}
				const s = ressort(frame, q, fps, 240, 12);
				const part = avance(frame, sortie + k, sortie + k + 9, Easing.in(Easing.cubic));
				if (part >= 1) {
					return null;
				}
				const flotte = Math.sin((frame + k * 11) / 14) * 6;
				return (
					<div
						key={k}
						style={{
							position: 'absolute',
							left: b.x,
							top: b.y,
							width: b.w,
							height: b.h,
							opacity: borne(s * 1.6) * (1 - part),
							transform: `translateY(${flotte + (1 - s) * 40}px) scale(${(0.85 + 0.15 * s) * (1 - 0.5 * part)})`,
						}}
					>
						<div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 30, boxShadow: C.ombre}} />
						<div
							style={{
								position: 'absolute',
								[b.queue === 'g' ? 'left' : 'right']: 34,
								bottom: -12,
								width: 28,
								height: 28,
								background: '#fff',
								transform: 'rotate(45deg)',
								boxShadow: '6px 6px 10px rgba(15,23,42,0.05)',
							}}
						/>
						{[0.78, 0.55, 0.66].slice(0, b.h > 110 ? 3 : 2).map((l, i) => (
							<div key={i} style={{position: 'absolute', left: 28, top: 24 + i * 26, width: (b.w - 56) * l, height: 12, borderRadius: 6, background: C.ligne}} />
						))}
					</div>
				);
			})}
		</>
	);
};

const RANG = {y0: 200, h: 128, pas: 142};

const Ligne: React.FC<{n: number; quand: number; picto: React.ReactNode; texte: string; sous?: React.ReactNode}> = ({n, quand, picto, texte, sous}) => (
	<Carte quand={quand} x={72} y={RANG.y0 + (n - 1) * RANG.pas} largeur={936} hauteur={RANG.h} clic>
		<Pastille n={n} quand={quand} style={{position: 'absolute', left: 24, top: 36}} />
		<div style={{position: 'absolute', left: 98, top: 12, width: 104, height: 104}}>{picto}</div>
		<div style={{position: 'absolute', left: 224, top: sous ? 22 : 42, right: 24}}>
			<div style={etiquette}>{texte}</div>
			{sous}
		</div>
	</Carte>
);

/** Un petit texte qui entre en douceur à son moment. */
const Sous: React.FC<{quand: number; children: React.ReactNode}> = ({quand, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand) {
		return null;
	}
	const s = doux(frame, quand, fps, 12);
	return <span style={{display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 12}px)`}}>{children}</span>;
};

const SceneListe: Scene = ({debut}) => {
	const {at} = useTl();
	const qSurtout = at('on entend surtout');
	const q1 = at('ça va déshumaniser');
	const qDomicile = at('Dans le secteur');
	const qPossible = at('pas possible');
	const q2 = at('Que ça coûte');
	const qCher = at('très cher');
	const q3 = at('grandes boîtes');
	const qPermettre = at('se le permettre');
	const qMoyens = at('gros moyens');
	const qAmerique = at('Amérique');
	const q4 = at('Il faut savoir');
	const qDoigts = at('bout des doigts');
	const qInstaller = at('installer');
	// « Et que forcément, ce n'est pas fait pour moi » : la carte part sur « Et que forcément » pour rester lisible
	// avant le plan de fin (1,3 s plus tard, la phrase est dite).
	const q5 = at('Et que forcément');
	return (
		<>
			<Titre texte="On entend *plein de choses*." debut={debut} taille={64} />
			<Bulles quand={debut + 2} sortie={qSurtout} />
			<Ligne
				n={1}
				quand={q1}
				texte="Ça va déshumaniser"
				picto={
					<>
						<Picto def={MERE} quand={q1 + 2} taille={104} />
						<CoeurBat quand={qDomicile} taille={104} />
					</>
				}
				sous={
					<div style={{...petit, marginTop: 6}}>
						<Sous quand={qPossible}>Ce n'est pas possible</Sous>
					</div>
				}
			/>
			<Ligne n={2} quand={q2} texte="Ça coûte très cher" picto={<Pieces quand={qCher} taille={104} />} />
			<Ligne
				n={3}
				quand={q3}
				texte="Que des grandes boîtes"
				picto={
					<>
						<Picto def={TOUR} quand={q3 + 2} taille={104} />
						<Fenetres quand={qPermettre} dessin={q3 + 6} taille={104} />
					</>
				}
				sous={
					<div style={{...petit, marginTop: 6}}>
						<Sous quand={qMoyens}>Avec des gros moyens,&nbsp;</Sous>
						<Sous quand={qAmerique}>
							<Repere quand={qAmerique} taille={30} />
							en Amérique
						</Sous>
					</div>
				}
			/>
			<Ligne
				n={4}
				quand={q4}
				texte="Il faut savoir s'y connaître"
				picto={
					<>
						<Picto def={MAIN} quand={q4 + 2} taille={104} />
						<Touche quand={qDoigts} x={47.5} y={12} />
						<div style={{position: 'absolute', left: 66, top: -2}}>
							<Roue quand={qInstaller} taille={44} />
						</div>
					</>
				}
				sous={
					<div style={{...petit, marginTop: 6}}>
						<Sous quand={qDoigts}>Sur le bout des doigts</Sous>
					</div>
				}
			/>
			<Ligne
				n={5}
				quand={q5}
				texte="Pas fait pour moi"
				picto={
					<>
						<TourFantome quand={q5 + 4} taille={104} />
						<Picto def={PETITE_AGENCE} quand={q5 + 2} taille={104} />
					</>
				}
			/>
		</>
	);
};

export const video: Video = {
	id: 'idees-recues',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'Déjà, je la comprends', Scene: SceneComprends},
		{debut: 'On entend plein de choses', Scene: SceneListe},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
