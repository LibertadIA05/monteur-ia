// « Qui es-tu ? » : interview au studio, rush DJI 0011 de 96,5 à 118,9 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/qui-es-tu/guide.json. Aucun chiffre à l'écran ; les textes sont les mots de la question et de Martin.
import {evolvePath} from '@remotion/paths';
import React from 'react';
import {Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, MARGE, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import {analyser, trouver} from '../moteur/reperes.ts';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic} from '../motion/Carte.tsx';
import {Horloge} from '../motion/Horloge.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {COEUR, PERSONNES} from '../motion/pictos.ts';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const BORNE = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};

// ---- pictogrammes d'après les phrases (viewBox 100 x 100) ---------------------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « une réponse rapide » : le chronomètre (l'aiguille et l'arc tournent dans la scène). */
const CHRONO: DefPicto = {traits: [cercle(50, 56, 34), 'M 42 12 L 58 12', 'M 50 12 L 50 22', 'M 76 29 L 82 23']};
/** « sans aucune réflexion » : la bulle de pensée (barrée dans la scène). */
const BULLE: DefPicto = {
	traits: [
		'M 30 62 C 14 62 12 42 28 40 C 26 24 46 16 56 28 C 64 16 86 20 84 38 C 98 40 98 62 82 62 C 78 72 60 74 54 66 C 46 74 32 72 30 62 Z',
		cercle(24, 80, 5),
		cercle(13, 91, 3),
	],
};
/** « qui croit en l'IA » : une puce, ses broches (« IA » écrit dedans). */
const PUCE: DefPicto = {
	traits: [
		rectArrondi(24, 24, 52, 52, 9),
		'M 38 24 L 38 12', 'M 50 24 L 50 12', 'M 62 24 L 62 12',
		'M 38 76 L 38 88', 'M 50 76 L 50 88', 'M 62 76 L 62 88',
		'M 24 38 L 12 38', 'M 24 50 L 12 50', 'M 24 62 L 12 62',
		'M 76 38 L 88 38', 'M 76 50 L 88 50', 'M 76 62 L 88 62',
	],
};
/** « l'administratif » : la pile de dossiers. */
const DOSSIERS: DefPicto = {
	traits: [
		rectArrondi(28, 14, 54, 70, 6),
		'M 20 24 L 20 92 L 72 92',
		'M 38 32 L 72 32',
		'M 38 45 L 72 45',
		'M 38 58 L 72 58',
		'M 38 71 L 60 71',
	],
};
/** « l'humain » : une personne. */
const PERSONNE: DefPicto = {traits: [cercle(50, 30, 14), buste(50, 30, 14, 26, 94)]};

/** Un trait qui se dessine à un moment choisi (dans un svg en viewBox 100 x 100). */
const Trait: React.FC<{d: string; quand: number; duree?: number; couleur?: string; epaisseur?: number}> = ({d, quand, duree = 8, couleur = C.orange, epaisseur = 6}) => {
	const frame = useCurrentFrame();
	const p = avance(frame, quand, quand + duree);
	if (p <= 0) {
		return null;
	}
	const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
	return <path d={d} fill="none" stroke={couleur} strokeWidth={epaisseur} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />;
};

// ---- la question, écrite dès l'image 0 et remplie au fil de la voix ------------------------------------------------
const MotsDits: React.FC<{de: string; a: string; taille: number; interligne?: number}> = ({de, a, taille, interligne = 1.2}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {tl} = useTl();
	const i = trouver(analyser(de).phrase, tl.mots);
	const j0 = trouver(analyser(a).phrase, tl.mots);
	if (i === null || j0 === null) {
		throw new Error(`MotsDits : repère introuvable (« ${de} » / « ${a} »)`);
	}
	const j = j0 + analyser(a).phrase.split(/\s+/).length - 1;
	return (
		<div style={{font: `700 ${taille}px/${interligne} ${POPPINS}`, letterSpacing: -1}}>
			{tl.mots.slice(i, j + 1).map((m, k) => {
				const f = Math.round(m.t * fps);
				const p = interpolate(frame, [f - 1, f + 4], [0, 1], BORNE);
				return (
					<span
						key={k}
						style={{
							display: 'inline-block',
							marginRight: '0.24em',
							color: interpolateColors(p, [0, 1], [C.grisClair, m.cle ? C.orange : C.ardoise]),
							transform: `translateY(${-6 * Math.sin(p * Math.PI)}px)`,
						}}
					>
						{m.mot}
					</span>
				);
			})}
		</div>
	);
};

/** Le chronomètre : dessiné à « rapide », l'aiguille file, l'arc orange se remplit jusqu'à « Qui es-tu Martin ? », puis pulse. */
const Chrono: React.FC<{quand: number; top: number; taille: number}> = ({quand, top, taille}) => {
	const frame = useCurrentFrame();
	const k = frame - quand - 10;
	const rempli = avance(frame, quand + 10, top, Easing.linear);
	const pulse = frame >= top ? Math.abs(Math.sin(((frame - top) / 30) * Math.PI * 2.5)) : 0;
	const circ = 2 * Math.PI * 34;
	const angle = k > 0 ? k * 14 : 0;
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{k > 0 ? (
					<circle
						cx={50}
						cy={56}
						r={34}
						fill="none"
						stroke={C.orange}
						strokeWidth={7 + pulse * 3}
						strokeDasharray={`${rempli * circ} ${circ}`}
						transform="rotate(-90 50 56)"
						opacity={0.85}
					/>
				) : null}
			</svg>
			<Picto def={CHRONO} quand={quand} taille={taille} />
			{k > 0 ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<line x1={50} y1={56} x2={50} y2={32} stroke={C.ardoise} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${angle} 50 56)`} />
					<circle cx={50} cy={56} r={4.5} fill={C.ardoise} />
				</svg>
			) : null}
		</div>
	);
};

/** La bulle de pensée, barrée d'une croix orange à « réflexion ». */
const Bulle: React.FC<{quand: number; barre: number; taille: number}> = ({quand, barre, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const choc = frame >= barre ? 1 + 0.06 * Math.sin(borne((frame - barre) / 8) * Math.PI) : 1;
	const s = ressort(frame, barre, fps, 260, 12);
	return (
		<div style={{position: 'relative', width: taille, height: taille, transform: `scale(${choc})`}}>
			<Picto def={BULLE} quand={quand} taille={taille} />
			<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: borne(s * 2)}}>
				<Trait d="M 34 28 L 78 70" quand={barre} duree={6} epaisseur={7} />
				<Trait d="M 78 28 L 34 70" quand={barre + 4} duree={6} epaisseur={7} />
			</svg>
		</div>
	);
};

const SceneQuestion: Scene = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qRapide = at('rapide');
	const qSans = at('sans aucune réflexion');
	const qReflexion = at('réflexion');
	const qQui = at('Qui es-tu Martin');
	const pop = frame >= qQui ? 0.95 + 0.05 * ressort(frame, qQui, fps, 320, 10) : 1;
	return (
		<>
			<div style={{position: 'absolute', left: MARGE, right: MARGE, top: 92}}>
				<div style={{display: 'inline-block', background: C.ardoise, color: '#fff', borderRadius: 12, padding: '10px 24px', font: `600 34px/1.2 ${POPPINS}`, marginBottom: 34}}>
					La question
				</div>
				<MotsDits de="Qu'est-ce que tu" a="qui es-tu" taille={50} />
				<div style={{marginTop: 6}}>
					<MotsDits de="Je veux" a="réflexion" taille={50} />
				</div>
				<div style={{marginTop: 18, transformOrigin: '0% 60%', transform: `scale(${pop})`}}>
					<MotsDits de="Qui es-tu Martin" a="Martin" taille={98} interligne={1.1} />
				</div>
			</div>
			<Carte quand={qRapide - 3} x={72} y={600} largeur={456} hauteur={290} clic>
				<div style={{position: 'absolute', left: 113, top: 25}}>
					<Chrono quand={qRapide} top={qQui} taille={230} />
				</div>
			</Carte>
			<Carte quand={qSans - 2} x={552} y={600} largeur={456} hauteur={290} clic>
				<div style={{position: 'absolute', left: 113, top: 25}}>
					<Bulle quand={qSans} barre={qReflexion} taille={230} />
				</div>
			</Carte>
		</>
	);
};

// ---- 2. Un jeune ambitieux qui croit en l'IA, même là où on croit que ça peut déshumaniser -------------------------
/** « IA » dans la puce : orange, avec des signaux qui courent sur les broches à partir de « l'IA ». */
const Puce: React.FC<{quand: number; ia: number; taille: number}> = ({quand, ia, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, ia, fps, 260, 11);
	const k = frame - ia;
	const broches: [number, number, number, number][] = [
		[38, 24, 38, 10], [62, 24, 62, 10], [38, 76, 38, 90], [62, 76, 62, 90],
		[24, 38, 10, 38], [24, 62, 10, 62], [76, 38, 90, 38], [76, 62, 90, 62],
	];
	return (
		<div style={{position: 'relative', width: taille, height: taille}}>
			<Picto def={PUCE} quand={quand} taille={taille} duree={10} />
			{frame >= ia ? (
				<>
					<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						{broches.map(([x0, y0, x1, y1], i) => {
							const p = ((k + i * 4) % 20) / 20;
							return <circle key={i} cx={x0 + (x1 - x0) * p} cy={y0 + (y1 - y0) * p} r={3.2} fill={C.orange} opacity={1 - p} />;
						})}
					</svg>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: taille * 0.5 - taille * 0.16,
							textAlign: 'center',
							font: `800 ${Math.round(taille * 0.26)}px/1.2 ${POPPINS}`,
							color: C.orange,
							transform: `scale(${s})`,
						}}
					>
						IA
					</div>
				</>
			) : null}
		</div>
	);
};

/** Le cœur entre les deux personnes : il apparaît avec elles, vacille à « croire », se brise à « déshumaniser ». */
const Coeur: React.FC<{quand: number; vacille: number; casse: number; taille: number}> = ({quand, vacille, casse, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = ressort(frame, quand, fps, 260, 10);
	const c = avance(frame, casse, casse + 12, Easing.out(Easing.back(2)));
	const tremble = frame >= vacille && frame < casse ? 4 * Math.sin((frame - vacille) * 1.9) : 0;
	const gauche = 'M 50 56 C 37 47 33 39 37 32 C 41 26 47 27 50 33 L 46 40 L 53 46 L 48 51 Z';
	const droite = 'M 50 56 C 63 47 67 39 63 32 C 59 26 53 27 50 33 L 46 40 L 53 46 L 48 51 Z';
	if (frame < quand) {
		return null;
	}
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<g style={{transformOrigin: '50px 44px', transform: `scale(${pop}) rotate(${tremble}deg)`}}>
				{c <= 0 ? <path d={COEUR} fill={C.orange} /> : null}
				{c > 0 ? (
					<>
						<path d={gauche} fill={C.orange} style={{transformOrigin: '50px 56px', transform: `translate(${-3.5 * c}px, ${3 * c}px) rotate(${-12 * c}deg)`}} />
						<path d={droite} fill={C.orange} style={{transformOrigin: '50px 56px', transform: `translate(${3.5 * c}px, ${3 * c}px) rotate(${12 * c}deg)`}} />
					</>
				) : null}
			</g>
		</svg>
	);
};

const Apparait: React.FC<{quand: number; style?: React.CSSProperties; children: React.ReactNode}> = ({quand, style, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = doux(frame, quand, fps, 12);
	if (frame < quand) {
		return null;
	}
	return <div style={{...style, opacity: s, transform: `translateY(${(1 - s) * 16}px)`}}>{children}</div>;
};

const SceneAmbitieux: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const qCroit = at('croit en');
	const qIA = at("l'IA");
	const qMeme = at('même dans les secteurs');
	const qSecteurs = at('secteurs');
	const qCroire = at('on peut croire');
	const qDeshum = at('déshumaniser');
	const ia = interpolate(frame, [qIA - 1, qIA + 4], [0, 1], BORNE);
	return (
		<>
			<Titre texte="Un jeune *ambitieux*" debut={debut} />
			<Carte quand={qCroit - 3} x={72} y={236} largeur={936} hauteur={196} clic>
				<div style={{position: 'absolute', left: 36, top: 26}}>
					<Puce quand={qCroit} ia={qIA} taille={144} />
				</div>
				<div style={{position: 'absolute', left: 220, top: 64, ...etiquette, fontSize: 58}}>
					Qui croit en <span style={{color: interpolateColors(ia, [0, 1], [C.ardoise, C.orange])}}>l'IA</span>
				</div>
			</Carte>
			<Carte quand={qMeme - 2} x={72} y={456} largeur={936} hauteur={432} clic>
				<div style={{position: 'absolute', left: 22, top: 66, width: 290, height: 290}}>
					<Picto def={PERSONNES} quand={qSecteurs - 4} taille={290} duree={10} />
					<Coeur quand={qSecteurs + 6} vacille={qCroire} casse={qDeshum} taille={290} />
				</div>
				{frame >= qDeshum ? <Clic quand={qDeshum} /> : null}
				<div style={{position: 'absolute', left: 336, top: 46, right: 24}}>
					<div style={{...etiquette, fontSize: 56, lineHeight: 1.1}}>
						Même dans
						<br />
						les secteurs
					</div>
					<Apparait quand={qCroire} style={{marginTop: 24, font: `600 40px/1.25 ${INTER}`, color: C.gris}}>
						où on peut croire que ça peut
					</Apparait>
					<Apparait quand={qDeshum} style={{marginTop: 8, font: `700 76px/1.1 ${POPPINS}`, color: C.orange, letterSpacing: -1.5}}>
						déshumaniser.
					</Apparait>
				</div>
			</Carte>
		</>
	);
};

// ---- 3. Libérer tout le temps que l'administratif prend à l'humain, pour le remettre… vers l'humain --------------
// Dans la carte (936 x 640) : les dossiers à gauche, la personne à droite ; l'horloge naît au centre à « libérer »,
// glisse vers les dossiers à « l'administratif » (le temps qu'il prend), puis part vers la personne à « pour le remettre »
// et y reste ; à « vers l'humain », le cœur bat et « L'humain » passe en orange.
const POS = {centre: [468, 165], dossiers: [262, 222], humain: [770, 150]} as const;

const SceneTemps: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qLib = at('libérer');
	const qTemps = at('tout le temps');
	const qAdmin = at("l'administratif");
	const qPrend = at('prend à');
	const qImportant = at("là où c'est important");
	const qVers = at("vers l'humain");
	// le vol part sur « pour le remettre » et se pose sur « remettre » : le temps revient à la personne, et y reste
	const envol = at('pour le remettre');
	const atterrit = at('remettre') + 8;
	// l'horloge : naissance, glissement vers les dossiers, vol vers la personne
	const nait = ressort(frame, qLib, fps, 240, 11);
	const pris = ressort(frame, qAdmin + 4, fps, 160, 16);
	const vol = avance(frame, envol, atterrit, Easing.inOut(Easing.cubic));
	const pose = ressort(frame, atterrit, fps, 300, 9);
	const [x0, y0] = POS.centre;
	const [x1, y1] = POS.dossiers;
	const [x2, y2] = POS.humain;
	const xa = x0 + (x1 - x0) * pris;
	const ya = y0 + (y1 - y0) * pris;
	const cx = xa + (x2 - xa) * vol;
	const cy = ya + (y2 - ya) * vol - Math.sin(vol * Math.PI) * 110;
	const echelle = (1 - 0.18 * vol) * (frame >= atterrit ? 0.94 + 0.06 * pose : 1);
	const tourne = Math.max(0, frame - qLib) / fps;
	const heures = 10 + tourne * 2.6;
	const trainee = frame >= qTemps ? Math.min(((frame - qTemps) / fps) * 2.6, 11.9) : 0;
	// les rayons de « libérer »
	const r = avance(frame, qLib + 2, qLib + 16, Easing.out(Easing.cubic));
	const TAILLE = 200;
	// la flèche du vol, de l'horloge glissée vers la personne
	const fleche = `M ${xa} ${ya} Q ${(xa + x2) / 2} ${Math.min(ya, y2) - 230} ${x2} ${y2}`;
	const pf = avance(frame, envol, atterrit - 2);
	const coeur = ressort(frame, atterrit, fps, 300, 10) * (frame >= qVers ? 1 + 0.14 * Math.abs(Math.sin(((frame - qVers) / fps) * Math.PI * 2.2)) : 1);
	const humain = interpolate(frame, [qVers - 1, qVers + 5], [0, 1], BORNE);
	return (
		<>
			{frame < qImportant ? <Titre texte="*Libérer* tout le temps" debut={debut} taille={76} /> : <Titre texte="Là où c'est *important*." debut={qImportant} taille={72} />}
			<Carte quand={debut + 2} x={72} y={226} largeur={936} hauteur={640} clic>
				{/* les dossiers, à « l'administratif » */}
				<div style={{position: 'absolute', left: 44, top: 262}}>
					<Picto def={DOSSIERS} quand={qAdmin - 3} taille={240} duree={6} />
				</div>
				<Apparait quand={qAdmin + 2} style={{position: 'absolute', left: 4, width: 320, top: 516, textAlign: 'center', ...etiquette, fontSize: 40}}>
					L'administratif
				</Apparait>
				{/* la personne, à « prend à l'humain » */}
				<div style={{position: 'absolute', left: 650, top: 262}}>
					<Picto def={PERSONNE} quand={qPrend - 3} taille={240} duree={6} />
				</div>
				<Apparait quand={qPrend} style={{position: 'absolute', left: 610, width: 320, top: 516, textAlign: 'center', ...etiquette, fontSize: 40, color: interpolateColors(humain, [0, 1], [C.ardoise, C.orange])}}>
					L'humain
				</Apparait>
				{/* le cœur de la personne, quand le temps lui revient */}
				{frame >= atterrit ? (
					<svg viewBox="0 0 100 100" width={120} height={120} style={{position: 'absolute', left: 710, top: 366, overflow: 'visible'}}>
						<path d={COEUR} fill={C.orange} style={{transformOrigin: '50px 44px', transform: `scale(${coeur * 1.6})`}} />
					</svg>
				) : null}
				{frame >= atterrit ? <Clic quand={atterrit} /> : null}
				{/* la flèche orange du vol */}
				{pf > 0 ? (
					<svg width={936} height={640} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						<path d={fleche} fill="none" stroke={C.orange} strokeWidth={6} strokeLinecap="round" opacity={0.5} {...evolvePath(pf, fleche)} />
					</svg>
				) : null}
				{/* l'horloge */}
				{frame >= qLib ? (
					<div style={{position: 'absolute', left: cx - TAILLE / 2, top: cy - TAILLE / 2, width: TAILLE, height: TAILLE, transform: `scale(${nait * echelle})`}}>
						<svg viewBox="0 0 100 100" width={TAILLE} height={TAILLE} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
							{Array.from({length: 8}, (_, i) => {
								const a = (i * Math.PI) / 4;
								const d0 = 52 + 10 * r;
								const d1 = 58 + 22 * r;
								return r > 0 && r < 1 ? (
									<line key={i} x1={50 + d0 * Math.cos(a)} y1={50 + d0 * Math.sin(a)} x2={50 + d1 * Math.cos(a)} y2={50 + d1 * Math.sin(a)} stroke={C.orange} strokeWidth={5} strokeLinecap="round" opacity={1 - r} />
								) : null;
							})}
						</svg>
						<Horloge heures={heures} taille={TAILLE} trainee={trainee} />
					</div>
				) : null}
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'qui-es-tu',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'Un jeune ambitieux', Scene: SceneAmbitieux},
		{debut: 'libérer', Scene: SceneTemps},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
