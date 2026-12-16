// « Ce qui rend une agence meilleure qu'une autre » : interview au studio, rush DJI 0010 de 349,95 à 409,7 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/agence-meilleure/guide.json. Pas de question à l'écran (elle renvoie à une réponse
// d'avant, hors du clip) : titre instantané sur la première phrase de Martin. Aucun chiffre à l'écran : Martin n'en dit aucun.
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {Horloge} from '../motion/Horloge.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE, COEUR, PERSONNES} from '../motion/pictos.ts';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 44px/1.12 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

// ---- pictogrammes dessinés d'après ses phrases (viewBox 100 x 100) -----------------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « tout remplacer » : une personne, et les flèches de l'échange vers une place vide (pointillés). */
const REMPLACER: DefPicto = {
	traits: [cercle(26, 34, 10), buste(26, 34, 10, 16, 86)],
	accents: ['M 42 22 C 52 12 62 12 68 18', 'M 62 14 L 68 18 L 63 24', 'M 58 46 C 50 54 42 54 36 48', 'M 42 52 L 36 48 L 41 42'],
};
/** la place vide (pointillés) : la personne que l'on voudrait remplacer */
const PLACE_VIDE = [cercle(74, 34, 10), buste(74, 34, 10, 16, 86)];

/** « la planification » : un planning de semaine, des créneaux qui se remplissent. */
const PLANNING: DefPicto = {
	traits: [rectArrondi(10, 16, 80, 70, 7), 'M 10 32 L 90 32', 'M 36.6 32 L 36.6 86', 'M 63.3 32 L 63.3 86', 'M 10 51 L 90 51', 'M 10 69 L 90 69', 'M 28 10 L 28 22', 'M 72 10 L 72 22'],
};
const CRENEAUX = [
	[13, 35, 21, 13],
	[66.3, 54, 21, 12],
	[39.6, 72, 21, 11],
	[39.6, 35, 21, 13],
	[13, 72, 21, 11],
	[66.3, 35, 21, 13],
];

/** « la coordination » : deux personnes, un échange dans les deux sens. */
const COORDINATION: DefPicto = {
	traits: [cercle(20, 34, 9), buste(20, 34, 9, 14, 84), cercle(80, 34, 9), buste(80, 34, 9, 14, 84)],
	accents: ['M 38 50 L 62 50', 'M 56 44 L 62 50 L 56 56', 'M 62 64 L 38 64', 'M 44 58 L 38 64 L 44 70'],
};

/** « la traçabilité » : le dossier sur sa tablette à pince, les cases cochées une à une. */
const TRACABILITE: DefPicto = {
	traits: [rectArrondi(20, 14, 60, 78, 7), rectArrondi(38, 8, 24, 12, 4), 'M 46 38 L 70 38', 'M 46 56 L 70 56', 'M 46 74 L 70 74'],
	accents: ['M 28 37 L 32 41 L 39 33', 'M 28 55 L 32 59 L 39 51', 'M 28 73 L 32 77 L 39 69'],
};

/** « le recrutement » : un CV, la photo, les lignes, et le + de l'arrivée. */
const RECRUTEMENT: DefPicto = {
	traits: [rectArrondi(16, 8, 56, 80, 7), cercle(44, 30, 9), 'M 30 54 C 30 44 37 41 44 41 C 51 41 58 44 58 54', 'M 28 66 L 60 66', 'M 28 76 L 52 76'],
	accents: [cercle(76, 74, 14), 'M 76 66 L 76 82', 'M 68 74 L 84 74'],
};

/** « des tâches administratives » : le formulaire et son tampon. */
const FORMULAIRE: DefPicto = {
	traits: [rectArrondi(18, 8, 56, 80, 6), 'M 28 24 L 62 24', 'M 28 36 L 54 36', rectArrondi(28, 46, 36, 9, 2), rectArrondi(28, 60, 36, 9, 2)],
	accents: [rectArrondi(62, 66, 26, 22, 4), 'M 75 66 L 75 56', 'M 67 56 L 83 56'],
};

/** « plus de qualité envers ses prestations » : la maison du bénéficiaire, le cœur du soin dedans. */
const PRESTATIONS: DefPicto = {
	traits: ['M 10 48 L 50 16 L 90 48', 'M 20 41 L 20 88 L 80 88 L 80 41'],
	pleins: ['M 50 76 C 38 68 33 60 36 53 C 39 47 46 47 50 53 C 54 47 61 47 64 53 C 67 60 62 68 50 76 Z'],
};

/** « qualité de vie au travail envers ses salariés » : la salariée, sourire, et le soleil. */
const SALARIE: DefPicto = {
	traits: [cercle(42, 34, 15), buste(42, 34, 15, 24, 92), 'M 35 37 C 38 42 46 42 49 37'],
	accents: [cercle(80, 20, 8), 'M 80 4 L 80 7', 'M 80 33 L 80 36', 'M 64 20 L 67 20', 'M 93 20 L 96 20', 'M 69 9 L 71 11', 'M 89 29 L 91 31', 'M 91 9 L 89 11'],
};

/** « une meilleure prospection » : la loupe qui cherche, sur les maisons du secteur. */
const PROSPECTION: DefPicto = {
	traits: ['M 6 70 L 20 58 L 34 70', 'M 10 66 L 10 88 L 30 88 L 30 66', 'M 60 78 L 72 68 L 84 78', 'M 63 75 L 63 92 L 81 92 L 81 75'],
	accents: [cercle(46, 38, 18), 'M 59 51 L 72 64'],
};

/** « acquérir ses clients » : un client qui arrive (la flèche entre), à l'inverse de celui qui part. */
const CLIENT_ARRIVE: DefPicto = {
	traits: [cercle(66, 30, 11), buste(66, 30, 11, 19, 84)],
	accents: ['M 6 54 L 34 54', 'M 24 44 L 34 54 L 24 64'],
};

// ---- petits éléments animés --------------------------------------------------------------------------------------
/** Tampon rond orange : croix (ce n'est pas) ou coche (c'est surtout). */
const Tampon: React.FC<{quand: number; type: 'non' | 'oui'; taille?: number; style?: React.CSSProperties}> = ({quand, type, taille = 64, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 280, 10);
	const trait = avance(frame, quand + 3, quand + 12);
	if (frame < quand) {
		return null;
	}
	return (
		<div style={{position: 'absolute', width: taille, height: taille, borderRadius: taille / 2, background: C.orange, transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`, boxShadow: '0 6px 16px rgba(246,116,43,.35)', ...style}}>
			<svg viewBox="0 0 100 100" width={taille} height={taille}>
				{type === 'non' ? (
					<>
						<path d="M 32 32 L 68 68" stroke="#fff" strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - borne(trait * 2)} fill="none" />
						<path d="M 68 32 L 32 68" stroke="#fff" strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - borne(trait * 2 - 1)} fill="none" />
					</>
				) : (
					<path d="M 28 52 L 44 67 L 73 35" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trait} fill="none" />
				)}
			</svg>
		</div>
	);
};

/** Texte barré d'un trait orange qui se dessine (ce que l'IA n'est pas). */
const Barre: React.FC<{quand: number; texte: string; style?: React.CSSProperties}> = ({quand, texte, style}) => {
	const frame = useCurrentFrame();
	const p = avance(frame, quand, quand + 12);
	return (
		<div style={{position: 'absolute', ...etiquette, ...style}}>
			<span style={{position: 'relative', color: p > 0.99 ? C.gris : C.ardoise}}>
				{texte}
				<span style={{position: 'absolute', left: -4, top: '54%', height: 6, width: `calc(${p * 100}% + 8px)`, background: C.orange, borderRadius: 3}} />
			</span>
		</div>
	);
};

/** Fin du moment plein écran qui contient l'image f (ou f s'il n'y en a pas) : un élément dit pendant un plein apparaît à sa sortie. */
const apresPlein = (f: number, pleins: [number, number][]) => {
	const p = pleins.find(([a, b]) => f >= a && f < b);
	return p ? p[1] : f;
};

// ---- 1. Le but de l'IA (titre dès l'image 0) ----------------------------------------------------------------------
const SceneBut: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at, tl} = useTl();
	const qRemplacer = at('tout remplacer');
	const qHumain = apresPlein(at('déshumaniser'), tl.pleins);
	const qRegagner = at('regagner');
	const qValeur = at('de la valeur');
	const qTaches = at('dans les tâches');
	const qAjoutee = at('toute cette valeur');
	// la jauge de valeur : remonte quand il dit « regagner de la valeur »
	const jauge = 0.22 + 0.5 * avance(frame, qValeur - 4, qValeur + 22, Easing.out(Easing.cubic)) + 0.22 * avance(frame, qAjoutee + 6, qAjoutee + 30, Easing.out(Easing.cubic));
	const lignes = [0, 1, 2];
	const vedette = avance(frame, qAjoutee, qAjoutee + 12);
	const pill = ressort(frame, qAjoutee + 12, fps, 240, 12);
	const respire = frame > qHumain + 20 ? 1 + 0.06 * Math.sin(((frame - qHumain) / fps) * Math.PI * 1.6) : 1;
	return (
		<>
			<Titre texte="Le but de *l'IA*…" debut={debut} instant />
			<Carte quand={qRemplacer} x={72} y={230} largeur={456} hauteur={244} clic>
				<div style={{position: 'absolute', left: 28, top: 22}}>
					<svg viewBox="0 0 100 100" width={130} height={130} style={{position: 'absolute', overflow: 'visible'}}>
						{PLACE_VIDE.map((d, i) => (
							<path key={i} d={d} fill="none" stroke={C.grisClair} strokeWidth={4} strokeLinecap="round" strokeDasharray="5 7" opacity={borne((frame - qRemplacer - 8) / 8)} />
						))}
					</svg>
					<Picto def={REMPLACER} quand={qRemplacer + 2} taille={130} />
				</div>
				<Tampon quand={qRemplacer + 10} type="non" style={{right: 26, top: 26}} />
				<Barre quand={qRemplacer + 14} texte="Tout remplacer" style={{left: 30, top: 168}} />
			</Carte>
			<Carte quand={qHumain} x={552} y={230} largeur={456} hauteur={244}>
				<div style={{position: 'absolute', left: 28, top: 22, width: 130, height: 130}}>
					<Picto def={PERSONNES} quand={qHumain + 2} taille={130} />
					{frame >= qHumain + 14 ? (
						<svg viewBox="0 0 100 100" width={130} height={130} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
							<g style={{transformOrigin: '50px 44px', transform: `scale(${ressort(frame, qHumain + 14, fps, 260, 10) * respire})`}}>
								<path d={COEUR} fill={C.orange} />
							</g>
						</svg>
					) : null}
				</div>
				<Tampon quand={qHumain + 10} type="non" style={{right: 26, top: 26}} />
				<Barre quand={qHumain + 14} texte="Déshumaniser" style={{left: 30, top: 168}} />
			</Carte>
			<Carte quand={qRegagner} x={72} y={500} largeur={936} hauteur={405}>
				<Tampon quand={qRegagner + 6} type="oui" taille={72} style={{left: 30, top: 30}} />
				<div style={{position: 'absolute', left: 124, top: 38, ...etiquette, fontSize: 50}}>
					Regagner de la <span style={{color: frame >= qValeur ? C.orange : C.ardoise}}>valeur</span>
				</div>
				{/* la jauge verticale, à droite */}
				<div style={{position: 'absolute', right: 40, top: 40, width: 64, height: 325, borderRadius: 18, background: '#F1F5F9', border: `3px solid ${C.ligne}`, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${jauge * 100}%`, background: C.orange, borderRadius: 14, opacity: borne((frame - qRegagner - 6) / 8)}} />
				</div>
				{/* les tâches : trois lignes, celle qui apporte la valeur ajoutée passe en orange */}
				{lignes.map((k) => {
					const q = qTaches + k * 5;
					const s = ressort(frame, q, fps, 200, 14);
					const orange = k === 2 ? vedette : 0;
					if (frame < q) {
						return null;
					}
					return (
						<div
							key={k}
							style={{
								position: 'absolute',
								left: 40,
								top: 128 + k * 86,
								width: 620,
								height: 68,
								borderRadius: 16,
								background: '#fff',
								border: `3px solid ${orange > 0.5 ? C.orange : C.ligne}`,
								opacity: borne(s * 1.5) * (k < 2 ? 1 - 0.45 * vedette : 1),
								transform: `translateX(${(1 - s) * 60}px)`,
							}}
						>
							<div style={{position: 'absolute', left: 18, top: 18, width: 30, height: 30, borderRadius: 8, border: `3px solid ${orange > 0.5 ? C.orange : C.grisClair}`}} />
							<div style={{position: 'absolute', left: 66, top: 20, width: 260 - k * 40, height: 10, borderRadius: 5, background: C.ligne}} />
							<div style={{position: 'absolute', left: 66, top: 38, width: 180 + k * 30, height: 10, borderRadius: 5, background: C.ligne}} />
						</div>
					);
				})}
				{frame >= qAjoutee + 12 ? (
					<div
						style={{
							position: 'absolute',
							left: 340,
							top: 128 + 2 * 86 + 9,
							background: C.orange,
							color: '#fff',
							borderRadius: 999,
							padding: '8px 20px',
							font: `700 30px/1.2 ${POPPINS}`,
							transform: `scale(${pill})`,
							transformOrigin: '0% 50%',
							boxShadow: '0 8px 18px rgba(246,116,43,.3)',
							whiteSpace: 'nowrap',
						}}
					>
						+ Valeur ajoutée
					</div>
				) : null}
				{frame >= qAjoutee + 12 ? <Clic quand={qAjoutee + 12} /> : null}
			</Carte>
		</>
	);
};

// ---- 2. Des sujets : le cœur du métier (après le plein écran « on a des agences qui ont des sujets ») ---------------------------------------------------------------------------
const SUJETS: {texte: string; def: DefPicto; repere: string}[] = [
	{texte: 'Planification', def: PLANNING, repere: 'planification'},
	{texte: 'Coordination', def: COORDINATION, repere: 'coordination'},
	{texte: 'Traçabilité', def: TRACABILITE, repere: 'traçabilité'},
	{texte: 'Recrutement', def: RECRUTEMENT, repere: 'recrutement'},
];
const CASE = (k: number) => ({x: k % 2 === 0 ? 72 : 552, y: k < 2 ? 292 : 604, w: 456, h: 288});

const SceneSujets: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	// « on a des agences qui ont des sujets » est dit en plein écran : le chapitre part à sa sortie, ses éléments aussi
	const qAgences = Math.max(at('des agences'), debut + 4);
	const qSujets = Math.max(at('des sujets'), debut + 8);
	const qTous = at('tous ces sujets-là');
	const qImportants = at('importants');
	const qCoeur = at('le cœur du métier');
	const qs = SUJETS.map((s) => at(s.repere));
	const vague = (k: number) => {
		// « tous ces sujets-là » : une vague orange passe sur les quatre cartes
		const d = frame - qTous - k * 4;
		return d >= 0 && d < 16 ? Math.sin((d / 16) * Math.PI) : 0;
	};
	const coeur = ressort(frame, qCoeur + 4, fps, 230, 10);
	const bat = frame > qCoeur + 18 ? 1 + 0.07 * Math.max(0, Math.sin(((frame - qCoeur) / fps) * Math.PI * 2.4)) : 1;
	const imp = ressort(frame, qImportants, fps, 240, 12);
	return (
		<>
			{frame < qCoeur ? (
				<Titre texte="Des agences qui ont|des *sujets*." debut={debut} taille={72} />
			) : (
				<Titre texte="C'est le *cœur*|du métier." debut={qCoeur} taille={72} />
			)}
			{frame < qCoeur ? (
				<div style={{position: 'absolute', left: 880, top: 104}}>
					<Picto def={AGENCE} quand={qAgences} taille={128} />
				</div>
			) : null}
			{SUJETS.map((s, k) => {
				const c = CASE(k);
				const vide = doux(frame, qSujets + k * 3, fps, 12);
				return frame >= qSujets && frame < qs[k] + 2 ? (
					<div
						key={`v${k}`}
						style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: 28, border: `3px dashed ${C.ligne}`, opacity: vide}}
					>
						<div style={{position: 'absolute', left: 26, top: 26, width: 56, height: 56, borderRadius: 28, border: `3px solid ${C.ligne}`}} />
					</div>
				) : null;
			})}
			{SUJETS.map((s, k) => {
				const c = CASE(k);
				const v = vague(k);
				return (
					<Carte key={k} quand={qs[k]} x={c.x} y={c.y} largeur={c.w} hauteur={c.h} clic={k === 0 || k === 3} style={{outline: v > 0 || frame >= qCoeur + 4 ? `${frame >= qCoeur + 4 ? 3 * coeur : 5 * v}px solid ${C.orange}` : undefined}}>
						<Pastille n={k + 1} quand={qs[k]} style={{position: 'absolute', left: 26, top: 26}} />
						<div style={{position: 'absolute', left: 163, top: 26}}>
							<Picto def={s.def} quand={qs[k] + 2} taille={130} />
							{k === 0
								? CRENEAUX.map(([x, y, w, h], i) => {
										const q = qs[0] + 16 + i * 9;
										return frame >= q ? (
											<svg key={i} viewBox="0 0 100 100" width={130} height={130} style={{position: 'absolute', left: 0, top: 0}}>
												<rect x={x} y={y} width={w * avance(frame, q, q + 6)} height={h} rx={2.5} fill={i % 3 === 1 ? C.ardoise : C.orange} opacity={0.85} />
											</svg>
										) : null;
									})
								: null}
						</div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', ...etiquette, fontSize: 42}}>{s.texte}</div>
					</Carte>
				);
			})}
			{frame >= qImportants && frame < qCoeur ? (
				<div
					style={{
						position: 'absolute',
						left: 540 - 140,
						width: 280,
						top: 555,
						textAlign: 'center',
						background: C.ardoise,
						color: '#fff',
						borderRadius: 999,
						padding: '10px 0',
						font: `700 34px/1.2 ${POPPINS}`,
						transform: `scale(${imp})`,
						boxShadow: '0 10px 24px rgba(15,23,42,.25)',
					}}
				>
					Importants
				</div>
			) : null}
			{frame >= qCoeur + 4 ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 872,
							top: 100,
							width: 136,
							height: 136,
							borderRadius: 68,
							background: C.orange,
							transform: `scale(${coeur * bat})`,
							boxShadow: '0 14px 34px rgba(246,116,43,.4)',
						}}
					>
						<svg viewBox="0 0 100 100" width={136} height={136}>
							<g style={{transformOrigin: '50px 50px', transform: 'translate(0px, 6px) scale(1.25)'}}>
								<path d={COEUR} fill="#fff" />
							</g>
						</svg>
					</div>
					<Clic quand={qCoeur + 4} />
				</>
			) : null}
		</>
	);
};

// ---- 3. C'est juste de la paperasse ------------------------------------------------------------------------------
const FEUILLES = ['Planification', 'Coordination', 'Traçabilité', 'Recrutement'];
const PENTES = [-3, 2.5, -1.5, 3];

const ScenePaperasse: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qPaperasse = at('paperasse');
	const qAdmin = at('tâches administratives');
	const qTemps = at('perd du temps');
	const tourne = Math.max(0, frame - qTemps - 4) / fps;
	return (
		<>
			<Titre texte="C'est juste de la|*paperasse*." debut={debut} />
			<Carte quand={qPaperasse} x={72} y={300} largeur={456} hauteur={600} clic>
				{FEUILLES.map((f, k) => {
					const q = qPaperasse + 4 + k * 5;
					const s = ressort(frame, q, fps, 210, 13);
					if (frame < q) {
						return null;
					}
					return (
						<div
							key={k}
							style={{
								position: 'absolute',
								left: 38,
								top: 40 + k * 112,
								width: 380,
								height: 190,
								borderRadius: 12,
								background: '#fff',
								border: `3px solid ${C.ardoise}`,
								boxShadow: '0 6px 14px rgba(15,23,42,.10)',
								transform: `translateY(${(1 - s) * -180}px) rotate(${PENTES[k] * s}deg)`,
								opacity: borne(s * 2),
							}}
						>
							<div style={{position: 'absolute', left: 22, top: 18, font: `600 30px/1.2 ${INTER}`, color: C.ardoise}}>{f}</div>
							<div style={{position: 'absolute', left: 22, top: 70, width: 300, height: 9, borderRadius: 5, background: C.ligne}} />
							<div style={{position: 'absolute', left: 22, top: 94, width: 250, height: 9, borderRadius: 5, background: C.ligne}} />
							<div style={{position: 'absolute', left: 22, top: 118, width: 280, height: 9, borderRadius: 5, background: C.ligne}} />
							<div style={{position: 'absolute', left: 22, top: 142, width: 200, height: 9, borderRadius: 5, background: C.ligne}} />
						</div>
					);
				})}
			</Carte>
			<Carte quand={qAdmin} x={552} y={300} largeur={456} hauteur={280} depuis="droite">
				<div style={{position: 'absolute', left: 26, top: 22}}>
					<Picto def={FORMULAIRE} quand={qAdmin + 2} taille={118} />
				</div>
				<div style={{position: 'absolute', left: 30, top: 160, ...etiquette, fontSize: 40}}>
					Tâches
					<br />
					administratives
				</div>
			</Carte>
			<Carte quand={qTemps} x={552} y={604} largeur={456} hauteur={296} depuis="droite" clic>
				<div style={{position: 'absolute', left: 24, top: 38}}>
					<Horloge heures={9 + tourne * 5} taille={220} trainee={Math.min(tourne * 5, 11.9)} />
				</div>
				<div style={{position: 'absolute', left: 258, top: 100, ...etiquette, fontSize: 38}}>
					On perd
					<br />
					du <span style={{color: C.orange}}>temps</span>
				</div>
			</Carte>
		</>
	);
};

// ---- 4. Une agence qui se différencie ----------------------------------------------------------------------------
const SceneDifference: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q1 = at('plus de qualité envers');
	const q1b = at('prestations');
	const q2 = at('qualité de vie');
	const q2b = at('salariés');
	const q3 = at('une meilleure prospection');
	const q4 = at('une meilleure façon');
	const q4b = at("d'acquérir");
	const sous = (q: number) => doux(frame, q, fps, 12);
	const cherche = frame > q3 + 20 ? Math.sin(((frame - q3) / fps) * Math.PI * 1.4) : 0;
	const arrive = avance(frame, q4b, q4b + 22, Easing.out(Easing.cubic));
	const ligne = (n: number, quand: number, y: number, picto: React.ReactNode, texte: React.ReactNode, extra?: React.ReactNode, clic?: boolean) => (
		<Carte quand={quand} x={72} y={y} largeur={936} hauteur={146} clic={clic}>
			<Pastille n={n} quand={quand} style={{position: 'absolute', left: 28, top: 45}} />
			<div style={{position: 'absolute', left: 106, top: 18, width: 110, height: 110}}>{picto}</div>
			<div style={{position: 'absolute', left: 246, top: extra ? 26 : 48, right: 24}}>
				<div style={{...etiquette, fontSize: 42}}>{texte}</div>
				{extra}
			</div>
		</Carte>
	);
	return (
		<>
			<Titre texte="Une agence qui se|*différencie*." debut={debut} taille={76} />
			{ligne(1, q1, 284, <Picto def={PRESTATIONS} quand={q1 + 2} taille={110} />, <>Plus de <span style={{color: C.orange}}>qualité</span></>,
				<div style={{...petit, marginTop: 6, opacity: sous(q1b), transform: `translateY(${(1 - sous(q1b)) * 12}px)`}}>envers ses prestations</div>, true)}
			{ligne(2, q2, 442, <Picto def={SALARIE} quand={q2 + 2} taille={110} />, 'Qualité de vie au travail',
				<div style={{...petit, marginTop: 6, opacity: sous(q2b), transform: `translateY(${(1 - sous(q2b)) * 12}px)`}}>envers ses salariés</div>)}
			{ligne(3, q3, 600,
				<div style={{transform: `translateX(${cherche * 6}px) rotate(${cherche * 4}deg)`}}>
					<Picto def={PROSPECTION} quand={q3 + 2} taille={110} />
				</div>,
				<>Une meilleure <span style={{color: C.orange}}>prospection</span></>, undefined, true)}
			{ligne(4, q4, 758,
				<div style={{transform: `translateX(${(1 - arrive) * -18}px)`}}>
					<Picto def={CLIENT_ARRIVE} quand={q4b} taille={110} />
				</div>,
				'Une meilleure façon',
				<div style={{...etiquette, fontSize: 42, marginTop: 2, opacity: sous(q4b), transform: `translateY(${(1 - sous(q4b)) * 12}px)`}}>
					d'<span style={{color: C.orange}}>acquérir</span> ses clients
				</div>, true)}
		</>
	);
};

export const video: Video = {
	id: 'agence-meilleure',
	chapitres: [
		{Scene: SceneBut},
		{debut: 'on a des agences', Scene: SceneSujets},
		{debut: "Parce que c'est juste", Scene: ScenePaperasse},
		{debut: "c'est une agence qui aura", Scene: SceneDifference},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
