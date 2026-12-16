// « Révolutionner la façon de penser » : interview au studio, rush DJI 0011 de 119,5 à 247,0 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/revolutionner/guide.json. Prise de position. Aucun chiffre à l'écran.
// « on est les derniers sur tout… » (🔴, sans source) : gardé, ses mots ; à l'écran seulement les quatre domaines qu'il cite,
// sans numéro, sans classement, sans flèche qui descend. Ni Napoléon ni drapeau : des schémas.
import {getLength, getPointAtLength} from '@remotion/paths';
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE, PERSONNES} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.12 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};

// ---- pictogrammes dessinés d'après ses phrases (viewBox 100 x 100) ------------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « un jeune ambitieux » : un buste, la flèche qui monte. */
const JEUNE: DefPicto = {
	traits: [cercle(34, 34, 13), buste(34, 34, 13, 22, 92)],
	accents: ['M 60 76 L 90 34', 'M 74 32 L 90 34 L 90 50'],
};
/** « la façon de penser » : une bulle de pensée. */
const PENSEE: DefPicto = {
	traits: ['M 30 62 C 14 62 12 42 28 40 C 28 24 48 20 54 32 C 60 18 84 22 80 38 C 94 40 92 62 76 62 Z', cercle(26, 76, 5), cercle(15, 88, 3)],
	pleins: [cercle(40, 47, 4), cercle(54, 47, 4), cercle(68, 47, 4)],
};
/** « la façon de voir les choses » : un œil. */
const OEIL: DefPicto = {
	traits: ['M 6 50 C 26 20 74 20 94 50 C 74 80 26 80 6 50 Z', cercle(50, 50, 16)],
	pleins: [cercle(50, 50, 7)],
};
/** « la façon d'agir » : quelqu'un qui part en courant. */
const AGIR: DefPicto = {
	traits: [cercle(62, 16, 8), 'M 60 26 L 50 56', 'M 57 33 L 70 44 L 82 38', 'M 57 33 L 42 40 L 36 52', 'M 50 56 L 64 70 L 60 90', 'M 50 56 L 40 74 L 22 78'],
	accents: ['M 8 38 L 28 38', 'M 4 52 L 24 52', 'M 10 66 L 28 66'],
};
/** « les mentalités » : trois têtes. */
const FOULE: DefPicto = {
	traits: [cercle(22, 44, 9), buste(22, 44, 9, 14, 88), cercle(78, 44, 9), buste(78, 44, 9, 14, 88), cercle(50, 34, 11), buste(50, 34, 11, 17, 88)],
};
/** « l'éducation » : un livre ouvert. */
const LIVRE: DefPicto = {
	traits: ['M 50 28 C 40 20 22 20 10 24 L 10 78 C 22 74 40 74 50 82', 'M 50 28 C 60 20 78 20 90 24 L 90 78 C 78 74 60 74 50 82', 'M 50 28 L 50 82'],
	accents: ['M 20 40 L 40 38', 'M 20 52 L 40 50', 'M 60 38 L 80 40'],
};
/** « la technologie » : un écran. */
const ECRAN: DefPicto = {
	traits: [rectArrondi(8, 14, 84, 56, 6), 'M 50 70 L 50 82', 'M 32 86 L 68 86'],
	accents: ['M 40 32 L 30 42 L 40 52', 'M 60 32 L 70 42 L 60 52'],
};
/** « la finance » : une pile de pièces. */
const PIECES: DefPicto = {
	traits: [
		'M 20 76 a 30 9 0 1 0 60 0 a 30 9 0 1 0 -60 0',
		'M 20 76 L 20 84 a 30 9 0 0 0 60 0 L 80 76',
		'M 20 58 a 30 9 0 1 0 60 0 a 30 9 0 1 0 -60 0',
		'M 20 58 L 20 66', 'M 80 58 L 80 66',
		'M 20 40 a 30 9 0 1 0 60 0 a 30 9 0 1 0 -60 0',
		'M 20 40 L 20 48', 'M 80 40 L 80 48',
	],
	accents: ['M 40 38 L 60 38'],
};
/** « l'économie » : l'usine et sa cheminée. */
const USINE: DefPicto = {
	traits: ['M 8 88 L 92 88', 'M 12 88 L 12 52 L 32 40 L 32 52 L 52 40 L 52 52 L 72 40 L 72 88', 'M 76 88 L 76 22 L 88 22 L 88 88'],
	accents: ['M 82 14 C 76 8 88 4 82 -4', 'M 22 66 L 30 66', 'M 42 66 L 50 66', 'M 60 66 L 66 66'],
};
/** « on se repose sur nos acquis » : le fauteuil. */
const FAUTEUIL: DefPicto = {
	traits: [
		'M 26 58 L 26 28 C 26 22 30 18 36 18 L 64 18 C 70 18 74 22 74 28 L 74 58',
		rectArrondi(18, 56, 64, 18, 6),
		'M 18 64 L 10 64 L 10 46 C 10 42 18 42 18 46 L 18 64',
		'M 82 64 L 90 64 L 90 46 C 90 42 82 42 82 46 L 82 64',
		'M 24 74 L 24 88', 'M 76 74 L 76 88',
	],
};
/** « pour développer » : la pousse. */
const POUSSE: DefPicto = {
	traits: ['M 12 88 L 88 88', 'M 50 88 C 50 72 50 60 50 40'],
	accents: ['M 50 66 C 36 66 26 56 26 44 C 40 44 50 52 50 66', 'M 50 54 C 62 54 74 44 74 30 C 60 30 50 40 50 54'],
};
/** « les métiers de la santé » : le stéthoscope. */
const STETHO: DefPicto = {
	traits: ['M 30 10 L 30 36 C 30 54 40 62 50 62 C 60 62 70 54 70 36 L 70 10', 'M 24 10 L 34 10', 'M 66 10 L 76 10', 'M 50 62 C 50 82 62 88 72 80', cercle(78, 72, 10)],
	pleins: [cercle(78, 72, 4)],
};
/** « tout est encore fait à la main » : la feuille et le crayon. */
const A_LA_MAIN: DefPicto = {
	traits: [rectArrondi(12, 8, 54, 78, 6), 'M 22 26 L 54 26', 'M 22 38 L 54 38', 'M 22 50 L 42 50'],
	accents: ['M 58 84 L 88 46', 'M 66 90 L 96 52', 'M 58 84 L 56 96 L 66 90', 'M 88 46 L 96 52'],
};
/** « hyper long » : le sablier (le sable coule dans la scène). */
const SABLIER: DefPicto = {
	traits: ['M 22 8 L 78 8', 'M 22 92 L 78 92', 'M 30 8 C 30 34 46 42 50 50 C 54 42 70 34 70 8', 'M 30 92 C 30 66 46 58 50 50 C 54 58 70 66 70 92'],
};
/** « hyper archaïque » : le vieux classeur à tiroirs, une toile d'araignée dans le coin. */
const ARCHIVES: DefPicto = {
	traits: [rectArrondi(16, 8, 68, 86, 5), 'M 16 36 L 84 36', 'M 16 64 L 84 64', 'M 42 22 L 58 22', 'M 42 50 L 58 50', 'M 42 78 L 58 78'],
	accents: ['M 84 8 L 66 8', 'M 84 8 L 84 26', 'M 84 8 L 70 22', 'M 74 8 C 74 14 78 18 84 18', 'M 68 8 C 68 18 74 24 84 24'],
};

// ---- 1. La question (titre dès l'image 0) -------------------------------------------------------------------------
const SceneAuDela: Scene = () => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const q = at('Un jeune ambitieux');
	const monte = frame > q + 30 ? Math.sin((frame - q - 30) / 9) * 5 : 0;
	return (
		<>
			<Question de="Et au-delà" a="artificielle" />
			<Carte quand={q} x={72} y={480} largeur={936} hauteur={340} clic>
				<div style={{position: 'absolute', left: 50, top: 50, transform: `translateY(${monte}px)`}}>
					<Picto def={JEUNE} quand={q + 2} taille={240} />
				</div>
				<div style={{position: 'absolute', left: 340, top: 96, ...etiquette, fontSize: 72, lineHeight: 1.1}}>
					Un jeune
					<br />
					<span style={{color: C.orange}}>ambitieux</span>
				</div>
			</Carte>
		</>
	);
};

// ---- 2. Révolutionner la façon de… penser, voir les choses, agir ---------------------------------------------------
const SceneFacons: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q1 = at('la façon de penser');
	const q2 = at('la façon de voir');
	const q3 = at("la façon d'agir");
	const qs = at('surtout');
	const tag = ressort(frame, qs, fps, 260, 11);
	const course = frame > q3 + 20 ? Math.max(0, Math.sin((frame - q3) / 5)) * 8 : 0;
	const regard = frame > q2 + 24 ? Math.sin((frame - q2) / 10) * 6 : 0;
	const ligne = (n: number, quand: number, y: number, picto: React.ReactNode, texte: string, clic: boolean, accent?: boolean) => (
		<Carte quand={quand} x={72} y={y} largeur={936} hauteur={150} clic={clic} style={accent && frame >= qs ? {boxShadow: `0 0 0 4px ${C.orange}, 0 18px 40px rgba(15,23,42,0.08)`} : undefined}>
			<Pastille n={n} quand={quand} style={{position: 'absolute', left: 30, top: 47}} />
			<div style={{position: 'absolute', left: 116, top: 17, width: 116, height: 116}}>{picto}</div>
			<div style={{position: 'absolute', left: 262, top: 44, ...etiquette, fontSize: 54}}>{texte}</div>
		</Carte>
	);
	return (
		<>
			<Titre texte="*Révolutionner*|la façon de…" debut={debut} />
			{ligne(1, q1, 320, <Picto def={PENSEE} quand={q1 + 2} taille={116} />, 'Penser', true)}
			{ligne(2, q2, 490,
				<div style={{transform: `translateX(${regard}px)`}}>
					<Picto def={OEIL} quand={q2 + 2} taille={116} />
				</div>,
				'Voir les choses', false)}
			{ligne(3, q3, 660,
				<div style={{transform: `translateX(${course}px)`}}>
					<Picto def={AGIR} quand={q3 + 2} taille={116} />
				</div>,
				'Agir', false, true)}
			{frame >= qs ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 520,
							top: 706,
							background: C.orange,
							color: '#fff',
							borderRadius: 999,
							padding: '8px 26px',
							font: `700 40px/1.15 ${POPPINS}`,
							transform: `scale(${tag}) rotate(${(1 - tag) * -8}deg)`,
						}}
					>
						surtout
					</div>
					<Clic quand={qs} />
				</>
			) : null}
		</>
	);
};

// ---- 3. Bien sûr mesurer : la jauge, et la façon dont les personnes travaillent -----------------------------------
const Jauge: React.FC<{quand: number; risques: number}> = ({quand, risques}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const trace = avance(frame, quand, quand + 14);
	const pose = ressort(frame, quand + 10, fps, 90, 7);
	// l'aiguille part de la gauche et se pose aux deux tiers : un risque mesuré ; ensuite elle respire à peine
	const angle = -90 + 120 * pose + (frame > quand + 40 ? Math.sin((frame - quand) / 11) * 3 : 0);
	const a = ((angle - 90) * Math.PI) / 180;
	const arc = (de: number, a2: number, r: number) => {
		const p = (t: number) => [50 + r * Math.cos(((t - 90) * Math.PI) / 180), 60 + r * Math.sin(((t - 90) * Math.PI) / 180)];
		const [x0, y0] = p(de);
		const [x1, y1] = p(a2);
		return `M ${x0} ${y0} A ${r} ${r} 0 ${a2 - de > 180 ? 1 : 0} 1 ${x1} ${y1}`;
	};
	const sur = borne((frame - risques) / 8);
	return (
		<svg viewBox="0 0 100 70" width={360} height={252} style={{overflow: 'visible'}}>
			<path d={arc(-90, -90 + 180 * trace, 40)} fill="none" stroke={C.ligne} strokeWidth={9} strokeLinecap="round" />
			{trace > 0.99 ? <path d={arc(-90, Math.max(-89, angle), 40)} fill="none" stroke={C.orange} strokeWidth={9} strokeLinecap="round" opacity={0.85} /> : null}
			{[-90, -45, 0, 45, 90].map((t) => {
				const r0 = 28;
				const r1 = 32;
				const c = ((t - 90) * Math.PI) / 180;
				return trace > (t + 90) / 180 ? (
					<line key={t} x1={50 + r0 * Math.cos(c)} y1={60 + r0 * Math.sin(c)} x2={50 + r1 * Math.cos(c)} y2={60 + r1 * Math.sin(c)} stroke={C.ardoise} strokeWidth={2.5} strokeLinecap="round" />
				) : null;
			})}
			{frame >= quand + 10 ? (
				<>
					<line x1={50} y1={60} x2={50 + 30 * Math.cos(a)} y2={60 + 30 * Math.sin(a)} stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" />
					<circle cx={50} cy={60} r={5} fill={C.ardoise} />
				</>
			) : null}
			{/* « des risques » : la zone haute de la jauge passe en hachures orange pâle */}
			{sur > 0 ? <path d={arc(50, 90, 47)} fill="none" stroke={C.orange} strokeWidth={3} strokeDasharray="3 3" opacity={sur} /> : null}
		</svg>
	);
};

const SceneMesurer: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qMes = at('mesurer');
	const qRis = at('mais des risques');
	const qChg = at('changer');
	const qPers = at('les personnes travaillent');
	const pill = ressort(frame, qRis, fps, 240, 12);
	const tour = avance(frame, qChg + 4, qChg + 30, Easing.out(Easing.cubic));
	const label = doux(frame, qPers, fps, 14);
	return (
		<>
			<Titre texte="Bien sûr|*mesurer*." debut={debut} />
			<Carte quand={qMes} x={72} y={320} largeur={456} hauteur={470} clic>
				<div style={{position: 'absolute', left: 48, top: 58}}>
					<Jauge quand={qMes + 2} risques={qRis} />
				</div>
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 350,
						textAlign: 'center',
						...etiquette,
						fontSize: 44,
						opacity: borne(pill * 1.4),
						transform: `translateY(${(1 - pill) * 18}px)`,
					}}
				>
					Des <span style={{color: C.orange}}>risques</span>
				</div>
			</Carte>
			<Carte quand={qChg} x={552} y={320} largeur={456} hauteur={470} depuis="droite">
				<div style={{position: 'absolute', left: 98, top: 34, width: 260, height: 260}}>
					<svg viewBox="0 0 100 100" width={260} height={260} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `rotate(${tour * 300 + (frame > qChg + 30 ? (frame - qChg - 30) * 0.6 : 0)}deg)`}}>
						<path d="M 50 6 A 44 44 0 1 1 12 28" fill="none" stroke={C.orange} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${tour * 240} 400`} />
						{tour > 0.6 ? <path d="M 6 18 L 12 28 L 22 22" fill="none" stroke={C.orange} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</svg>
					<div style={{position: 'absolute', left: 50, top: 50}}>
						<Picto def={PERSONNES} quand={qChg + 2} taille={160} />
					</div>
				</div>
				<div style={{position: 'absolute', left: 30, right: 30, top: 318, textAlign: 'center', ...etiquette, fontSize: 38, lineHeight: 1.18, opacity: label, transform: `translateY(${(1 - label) * 14}px)`}}>
					La façon dont
					<br />
					les personnes <span style={{color: C.orange}}>travaillent</span>
				</div>
			</Carte>
		</>
	);
};

// ---- 4. La deuxième question ---------------------------------------------------------------------------------------
const SceneQuestion2: Scene = () => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const q = at('les mentalités');
	const souffle = frame > q + 24 ? Math.sin((frame - q) / 8) * 4 : 0;
	return (
		<>
			<Question de="Et pourquoi" a="mentalités françaises" />
			<Carte quand={q} x={372} y={600} largeur={336} hauteur={270}>
				<div style={{position: 'absolute', left: 58, top: 30, transform: `translateY(${souffle}px)`}}>
					<Picto def={FOULE} quand={q + 2} taille={220} />
				</div>
			</Carte>
		</>
	);
};

// ---- 5. Très calquée sur le avant : le calque qui recopie la feuille d'avant ------------------------------------
/** Une feuille (232 x 292 px) : quatre lignes qui s'écrivent ; en pointillés orange, la copie faite sur le calque. */
const Feuille: React.FC<{trace: number; pointilles?: boolean; couleur: string}> = ({trace, pointilles, couleur}) => {
	const lignes: [number, number][] = [[192, 74], [168, 122], [182, 170], [128, 218]];
	return (
		<svg viewBox="0 0 232 292" width={232} height={292} style={{position: 'absolute', inset: 0}}>
			{lignes.map(([x1, y], i) => {
				const p = borne(trace * 4 - i);
				if (p <= 0) {
					return null;
				}
				const x = 44 + (x1 - 44) * p;
				return <line key={i} x1={44} y1={y} x2={x} y2={y} stroke={couleur} strokeWidth={pointilles ? 9 : 11} strokeLinecap="round" strokeDasharray={pointilles ? '14 14' : undefined} />;
			})}
		</svg>
	);
};

const SceneCalque: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qTrouve = at('je trouve');
	const qCal = at('calquée');
	const qAvant = at('sur le avant');
	const glisse = ressort(frame, qCal, fps, 120, 15);
	const copie = avance(frame, qCal + 10, qCal + 34);
	const fleche = avance(frame, qAvant, qAvant + 14, Easing.out(Easing.cubic));
	const recule = frame > qAvant + 14 ? Math.sin((frame - qAvant) / 7) * 6 : 0;
	return (
		<>
			<Titre texte="La mentalité|*française*." debut={debut} />
			<Carte quand={qTrouve} x={72} y={320} largeur={936} hauteur={520}>
				{/* la feuille d'avant */}
				<div style={{position: 'absolute', left: 250, top: 130, width: 232, height: 292, background: '#fff', border: `4px solid ${C.ardoise}`, borderRadius: 16}}>
					<Feuille trace={avance(frame, qTrouve + 4, qTrouve + 22)} couleur={C.ardoise} />
				</div>
				<div style={{position: 'absolute', left: 250, width: 240, top: 58, textAlign: 'center', ...etiquette, fontSize: 44, opacity: doux(frame, qAvant, fps, 12)}}>
					Avant
				</div>
				{/* le calque : il glisse dessus, puis recopie les mêmes traits */}
				{frame >= qCal ? (
					<div
						style={{
							position: 'absolute',
							left: 250 + 190 + (1 - glisse) * 360,
							top: 146,
							width: 232,
							height: 292,
							background: 'rgba(241,245,249,0.72)',
							border: `4px dashed ${C.orange}`,
							borderRadius: 16,
							opacity: borne(glisse * 1.5),
						}}
					>
						<Feuille trace={copie} pointilles couleur={C.orange} />
					</div>
				) : null}
				{/* sur le avant : la flèche repart en arrière */}
				{fleche > 0 ? (
					<svg viewBox="0 0 300 80" width={300} height={80} style={{position: 'absolute', left: 520, top: 40, overflow: 'visible', transform: `translateX(${recule}px)`}}>
						<path d={`M ${280} 40 L ${280 - 240 * fleche} 40`} stroke={C.orange} strokeWidth={9} strokeLinecap="round" fill="none" />
						{fleche > 0.8 ? <path d="M 66 16 L 40 40 L 66 64" stroke={C.orange} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
					</svg>
				) : null}
				{fleche > 0 ? <Clic quand={qAvant} /> : null}
			</Carte>
		</>
	);
};

// ---- 6. On n'avance plus à rien : les domaines qu'il cite (ni numéro ni classement), les acquis ------------------
const SceneDomaines: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qEdu = at("l'éducation");
	const qTech = at('la technologie');
	const qFin = at('la finance');
	const qEco = at("l'économie");
	const qRepos = at('se repose');
	const qInnove = at("on n'innove pas");
	const tampon = ressort(frame, qInnove, fps, 320, 13);
	const berce = frame > qRepos + 20 ? Math.sin((frame - qRepos) / 12) * 2.5 : 0;
	// 08/12/2026, vérification des faits : « on est les derniers sur tout » est sans source (🔴, sa phrase reste dans le
	// sous-titre). L'écran ne met plus en scène les quatre domaines : une barre qui avance par à-coups puis cale, sur
	// « On n'avance plus à rien » (ses mots, le titre), sans classement ni chiffre.
	void qTech;
	void qFin;
	void qEco;
	const elan = avance(frame, qEdu, qEdu + 40, Easing.out(Easing.cubic));
	const cale = frame > qEdu + 40 ? Math.sin((frame - qEdu) / 3) * 2 * Math.max(0, 1 - (frame - qEdu - 40) / 60) : 0;
	return (
		<>
			<Titre texte="On n'avance|*plus à rien*." debut={debut} />
			<Carte quand={qEdu} x={72} y={330} largeur={936} hauteur={250} clic>
				<div style={{position: 'absolute', left: 48, top: 60, width: 840, height: 36, borderRadius: 18, background: C.ligne}} />
				<div style={{position: 'absolute', left: 48 + cale, top: 60, width: 840 * 0.34 * elan, height: 36, borderRadius: 18, background: C.ardoise}} />
				<div style={{position: 'absolute', left: 48 + 840 * 0.34 * elan - 18, top: 51, width: 54, height: 54, borderRadius: 27, background: C.orange, opacity: elan > 0.98 ? 1 : 0, boxShadow: '0 6px 16px rgba(246,116,43,.35)'}}>
					<div style={{position: 'absolute', left: 17, top: 15, width: 7, height: 24, background: '#fff', borderRadius: 2}} />
					<div style={{position: 'absolute', left: 30, top: 15, width: 7, height: 24, background: '#fff', borderRadius: 2}} />
				</div>
				<div style={{position: 'absolute', left: 48, top: 140, ...etiquette, fontSize: 44, opacity: elan}}>
					On n'avance <span style={{color: C.orange}}>plus</span>.
				</div>
			</Carte>
			<Carte quand={qRepos} x={72} y={630} largeur={936} hauteur={250}>
				<div style={{position: 'absolute', left: 40, top: 40, transform: `rotate(${berce}deg)`, transformOrigin: '50% 90%'}}>
					<Picto def={FAUTEUIL} quand={qRepos + 2} taille={170} />
				</div>
				<div style={{position: 'absolute', left: 250, top: 38, ...etiquette, fontSize: 48, lineHeight: 1.15}}>
					On se repose
					<br />
					sur nos <span style={{color: C.orange}}>acquis</span>.
				</div>
			</Carte>
			{frame >= qInnove ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 590,
							top: 806,
							padding: '10px 24px',
							border: `5px solid ${C.orange}`,
							borderRadius: 14,
							background: '#fff',
							color: C.orange,
							font: `700 38px/1.1 ${POPPINS}`,
							whiteSpace: 'nowrap',
							transform: `rotate(-7deg) scale(${1.6 - 0.6 * tampon})`,
							opacity: borne(tampon * 2),
						}}
					>
						On n'innove pas.
					</div>
					<Clic quand={qInnove} />
				</>
			) : null}
		</>
	);
};

// ---- 7. Prêt à prendre ce risque-là : développer, la santé, un pays qui veut aller bien ---------------------------
const Pouls: React.FC<{quand: number; stable: number}> = ({quand, stable}) => {
	const frame = useCurrentFrame();
	const trace = avance(frame, quand, quand + 24, Easing.out(Easing.cubic));
	const d = 'M 0 40 L 120 40 L 140 40 L 152 14 L 166 68 L 180 4 L 194 56 L 204 40 L 330 40 L 342 40 L 354 22 L 366 58 L 378 12 L 390 50 L 398 40 L 600 40';
	const k = frame - stable;
	const point = k >= 0 ? (k % 40) / 40 : -1;
	return (
		<svg viewBox="0 0 600 80" width={840} height={112} style={{overflow: 'visible'}}>
			<path d={d} fill="none" stroke={C.ardoise} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${trace} 1`} />
			{point >= 0 ? <circle cx={600 * point} cy={40} r={9} fill={C.orange} opacity={0.9} /> : null}
		</svg>
	);
};

const ScenePret: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qDev = at('pour développer');
	const qMet = at('les métiers');
	const qSante = at('de la santé');
	const qPrim = at('primordial');
	const qPays = at('pour un pays');
	const qBien = at('aller bien');
	const pousse = ressort(frame, qDev + 2, fps, 70, 9);
	const prim = ressort(frame, qPrim, fps, 300, 11);
	const sante = doux(frame, qSante, fps, 12);
	const bien = doux(frame, qBien, fps, 12);
	return (
		<>
			<Titre texte="Prêt à prendre|*ce risque-là*." debut={debut} taille={76} />
			<Carte quand={qDev} x={72} y={300} largeur={300} hauteur={320}>
				<div style={{position: 'absolute', left: 50, top: 24, transformOrigin: '50% 100%', transform: `scaleY(${0.3 + 0.7 * pousse})`}}>
					<Picto def={POUSSE} quand={qDev + 2} taille={200} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 238, textAlign: 'center', ...etiquette, fontSize: 40}}>Développer</div>
			</Carte>
			<Carte quand={qMet} x={396} y={300} largeur={612} hauteur={320} depuis="droite">
				<div style={{position: 'absolute', left: 30, top: 50}}>
					<Picto def={STETHO} quand={qMet + 2} taille={200} />
				</div>
				<div style={{position: 'absolute', left: 260, top: 58, ...etiquette, fontSize: 48, lineHeight: 1.12, opacity: sante, transform: `translateY(${(1 - sante) * 14}px)`}}>
					Les métiers
					<br />
					de la <span style={{color: C.orange}}>santé</span>
				</div>
				{frame >= qPrim ? (
					<div
						style={{
							position: 'absolute',
							left: 260,
							top: 200,
							background: C.orange,
							color: '#fff',
							borderRadius: 999,
							padding: '8px 26px',
							font: `700 40px/1.15 ${POPPINS}`,
							transform: `scale(${prim})`,
							transformOrigin: '0% 50%',
						}}
					>
						Primordial
					</div>
				) : null}
			</Carte>
			{frame >= qPrim ? <Clic quand={qPrim} /> : null}
			<Carte quand={qPays} x={72} y={648} largeur={936} hauteur={240}>
				<div style={{position: 'absolute', left: 48, top: 30, ...etiquette, fontSize: 42}}>
					Un pays qui veut <span style={{color: C.orange, opacity: bien}}>aller bien</span>
				</div>
				<div style={{position: 'absolute', left: 48, top: 108}}>
					<Pouls quand={qPays + 4} stable={qBien} />
				</div>
			</Carte>
		</>
	);
};

// ---- 8. Encore fait à la main : hyper long, archaïque, aucune solution, les normes ------------------------------
const Sable: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = borne((frame - quand) / (fps * 4));
	const haut = 1 - p;
	const filet = frame > quand + 8 && p < 1 ? 1 : 0;
	return (
		<svg viewBox="0 0 100 100" width={150} height={150} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<path d={`M ${50 - 18 * haut} ${46 - 24 * haut} L ${50 + 18 * haut} ${46 - 24 * haut} L 50 48 Z`} fill={C.orange} opacity={0.85} />
			<path d={`M ${50 - 18 * p - 2} 88 L ${50 + 18 * p + 2} 88 L 50 ${86 - 22 * p} Z`} fill={C.orange} opacity={0.85} />
			{filet ? <line x1={50} y1={50} x2={50} y2={86} stroke={C.orange} strokeWidth={2} strokeDasharray="3 4" strokeDashoffset={-frame * 1.5} /> : null}
		</svg>
	);
};

const Normes: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const feuilles = Array.from({length: 9}, (_, i) => quand + i * 4);
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 300, height: 240}}>
			{feuilles.map((q, i) => {
				if (frame < q) {
					return null;
				}
				const s = ressort(frame, q, fps, 260, 14);
				const y = 160 - i * 15;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 40 + ((i * 37) % 3) * 6 - 6,
							top: y - (1 - s) * 120,
							width: 230,
							height: 40,
							background: '#fff',
							border: `3px solid ${C.ardoise}`,
							borderRadius: 6,
							transform: `rotate(${((i % 3) - 1) * 2.5}deg)`,
							opacity: borne(s * 1.6),
						}}
					>
						<div style={{position: 'absolute', left: 14, top: 10, width: 100, height: 4, borderRadius: 2, background: i === 8 ? C.orange : C.ligne}} />
					</div>
				);
			})}
		</div>
	);
};

const SceneMain: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qMain = debut + 3;
	const qLong = at('hyper long');
	const qArch = at('archaïque');
	const qAucune = at('aucune solution');
	const qNormes = at('le nombre de normes');
	const bascule = frame > qLong + 50 ? interpolate((frame - qLong - 50) % 60, [0, 14], [0, 180], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 0;
	const ecrit = frame > qMain + 30 ? Math.sin((frame - qMain) / 3) * 3 : 0;
	const vide = ressort(frame, qAucune + 8, fps, 200, 10);
	const tuile = (quand: number, x: number, contenu: React.ReactNode, texte: string, clic: boolean) => (
		<Carte quand={quand} x={x} y={300} largeur={296} hauteur={280} clic={clic}>
			<div style={{position: 'absolute', left: 73, top: 30, width: 150, height: 150}}>{contenu}</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 202, textAlign: 'center', ...etiquette, fontSize: 40}}>{texte}</div>
		</Carte>
	);
	return (
		<>
			<Titre texte="Encore fait|*à la main*." debut={debut} />
			{tuile(qMain, 72,
				<div style={{transform: `translate(${ecrit}px, ${-Math.abs(ecrit)}px)`}}>
					<Picto def={A_LA_MAIN} quand={qMain + 2} taille={150} />
				</div>,
				'À la main', false)}
			{tuile(qLong, 392,
				<div style={{position: 'relative', width: 150, height: 150, transform: `rotate(${bascule}deg)`}}>
					<Picto def={SABLIER} quand={qLong + 2} taille={150} style={{position: 'absolute', inset: 0}} />
					<Sable quand={qLong + 26} />
				</div>,
				'Hyper long', false)}
			{tuile(qArch, 712, <Picto def={ARCHIVES} quand={qArch + 2} taille={150} />, 'Archaïque', false)}
			{/* 08/12/2026, vérification des faits : « aucune solution » est faux d'après nos sources (🔴, sa phrase reste dans le
			    sous-titre) ; l'écran ne l'affirme plus et montre seulement « le nombre de normes », dès le début de la phrase. */}
			<Carte quand={qAucune} x={72} y={610} largeur={936} hauteur={290} clic>
				<div style={{position: 'absolute', left: 60, top: 18}}>
					<Normes quand={qAucune + 4} />
				</div>
				<div style={{position: 'absolute', left: 420, top: 110, ...etiquette, fontSize: 48, opacity: doux(frame, qAucune + 18, fps, 12)}}>
					Le nombre de <span style={{color: C.orange}}>normes</span>
				</div>
			</Carte>
		</>
	);
};

// ---- 9. Prêt à relever le défi : la montée jusqu'au sommet, et les agences accompagnées ---------------------------
const MONTAGNE = 'M 120 236 L 380 46 L 520 166 L 620 106 L 820 236';
const CHEMIN = 'M 170 232 L 262 196 L 222 158 L 312 118 L 284 92 L 380 46';

const Montee: React.FC<{quand: number; sommet: number}> = ({quand, sommet}) => {
	const frame = useCurrentFrame();
	const trace = avance(frame, quand, quand + 16);
	const p = avance(frame, quand + 6, sommet + 4, Easing.inOut(Easing.cubic));
	const L = getLength(CHEMIN);
	const pt = getPointAtLength(CHEMIN, Math.max(0.01, L * p)) ?? {x: 170, y: 232};
	const eclat = avance(frame, sommet + 4, sommet + 14, Easing.out(Easing.back(2)));
	return (
		<svg viewBox="0 0 936 270" width={936} height={270} style={{position: 'absolute', inset: 0}}>
			<path d="M 60 236 L 876 236" stroke={C.ardoise} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${trace} 1`} fill="none" />
			<path d={MONTAGNE} stroke={C.ardoise} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${trace} 1`} fill="none" />
			{p > 0 ? <path d={CHEMIN} stroke={C.orange} strokeWidth={5} strokeDasharray="10 12" strokeLinecap="round" fill="none" opacity={0.9} /> : null}
			{p > 0 ? <circle cx={pt.x} cy={pt.y} r={13} fill={C.orange} /> : null}
			{eclat > 0
				? [-60, -20, 20, 60].map((a) => {
						const r = ((a - 90) * Math.PI) / 180;
						return (
							<line
								key={a}
								x1={380 + 26 * Math.cos(r)}
								y1={46 + 26 * Math.sin(r)}
								x2={380 + (26 + 26 * eclat) * Math.cos(r)}
								y2={46 + (26 + 26 * eclat) * Math.sin(r)}
								stroke={C.orange}
								strokeWidth={5}
								strokeLinecap="round"
							/>
						);
					})
				: null}
		</svg>
	);
};

const SceneDefi: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qRel = at('à relever');
	const qDefi = at('le défi');
	const qAcc = at('accompagner');
	const qToutes = at('toutes ces agences');
	const qAg = at('ces agences');
	const qDom = at("d'aide à domicile");
	const qBes = at('qui en ont besoin');
	const fil = avance(frame, qAcc + 4, qDom + 10, Easing.inOut(Easing.cubic));
	const legende = doux(frame, qAg, fps, 12);
	const maisons = [
		{x: 210, q: qToutes},
		{x: 420, q: qAg},
		{x: 630, q: qDom},
	];
	return (
		<>
			<Titre texte="Prêt à|*relever le défi*." debut={debut} />
			<Carte quand={qRel} x={72} y={300} largeur={936} hauteur={270}>
				<Montee quand={qRel + 2} sommet={qDefi} />
			</Carte>
			<Carte quand={qAcc} x={72} y={600} largeur={936} hauteur={300} clic>
				<div style={{position: 'absolute', left: 40, top: 22, ...etiquette, fontSize: 42, color: C.orange}}>Accompagner</div>
				<svg viewBox="0 0 936 300" width={936} height={300} style={{position: 'absolute', inset: 0}}>
					<line x1={40} y1={206} x2={40 + 856 * fil} y2={206} stroke={C.orange} strokeWidth={5} strokeDasharray="10 12" strokeLinecap="round" />
				</svg>
				{maisons.map(({x, q}, i) => {
					const s = ressort(frame, q, fps, 240, 12);
					const k = frame - qBes - i * 4;
					const onde = k >= 0 ? (k % 30) / 30 : -1;
					return frame >= q ? (
						<div key={i} style={{position: 'absolute', left: x, top: 72, width: 128, height: 128, transform: `scale(${0.7 + 0.3 * s})`, opacity: borne(s * 1.5)}}>
							{onde >= 0 ? (
								<div style={{position: 'absolute', inset: -10, borderRadius: 74, border: `4px solid ${C.orange}`, transform: `scale(${0.8 + 0.5 * onde})`, opacity: 1 - onde}} />
							) : null}
							<Picto def={AGENCE} quand={q + 1} taille={128} duree={10} />
						</div>
					) : null;
				})}
				<div style={{position: 'absolute', left: 40, right: 40, top: 230, ...etiquette, fontSize: 38, opacity: legende, transform: `translateY(${(1 - legende) * 12}px)`}}>
					Toutes ces agences <span style={{color: C.orange}}>d'aide à domicile</span>
				</div>
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'revolutionner',
	chapitres: [
		{Scene: SceneAuDela},
		{debut: 'révolutionner un petit peu', Scene: SceneFacons},
		{debut: 'Bien sûr mesurer', Scene: SceneMesurer},
		{debut: "Et pourquoi ça t'importe", Scene: SceneQuestion2},
		{debut: "Parce qu'en fait", Scene: SceneCalque},
		{debut: 'On est les derniers', Scene: SceneDomaines},
		{debut: 'Moi je suis prêt', Scene: ScenePret},
		{debut: 'tout est encore hyper long', Scene: SceneMain},
		{debut: 'mais moi je suis prêt à relever', Scene: SceneDefi},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
