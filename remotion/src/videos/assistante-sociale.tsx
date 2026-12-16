// « L'assistante sociale partie ailleurs » : interview au studio, rush DJI 0010 de 572,5 à 644,8 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/assistante-sociale/guide.json. Aucun chiffre à l'écran ; la dirigeante n'est ni nommée ni dessinée
// de façon reconnaissable ; aucun nom ni logo de logiciel (« logiciel métier » est un schéma).
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {Horloge} from '../motion/Horloge.tsx';
import {cercle, Picto, rectArrondi, type DefPicto} from '../motion/Picto.tsx';
import {AGENCE, ONDES, TELEPHONE} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 44px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

// ---- pictogrammes de ce clip (viewBox 100 x 100), dessinés d'après ses phrases --------------------------------------
const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « une dirigeante d'agence » : une silhouette, chignon, col ouvert. Aucun trait qui la rende reconnaissable. */
const DIRIGEANTE: DefPicto = {
	traits: [cercle(50, 36, 13), cercle(50, 19, 6), buste(50, 36, 13, 26, 92)],
	accents: ['M 42 63 L 50 72 L 58 63'],
};

/** « il n'y a pas plus tard qu'il y a deux semaines » : un calendrier, sans aucun chiffre (les pages tournent dans la scène). */
const CALENDRIER: DefPicto = {
	traits: [rectArrondi(14, 22, 72, 66, 8), 'M 14 40 L 86 40', 'M 34 14 L 34 28', 'M 66 14 L 66 28'],
};

/** « quand elle était en déplacement » : la voiture. */
const VOITURE: DefPicto = {
	traits: ['M 8 70 L 8 56 L 22 51 L 33 36 L 67 36 L 78 51 L 92 56 L 92 70 Z', 'M 29 51 L 71 51', cercle(28, 72, 8), cercle(72, 72, 8)],
};

/** « contacts d'assistante sociale » : une professionnelle, son dossier sous le bras. */
const ASSISTANTE: DefPicto = {
	traits: [cercle(34, 30, 11), buste(34, 30, 11, 20, 90), rectArrondi(60, 48, 30, 24, 3), 'M 60 52 L 60 44 L 70 44 L 73 48'],
};

/** « pour lui proposer un bénéficiaire » : le dossier d'une personne à accompagner. */
const DOSSIER: DefPicto = {
	traits: [rectArrondi(14, 32, 72, 50, 6), 'M 14 38 L 14 27 C 14 24 16 22 19 22 L 38 22 L 44 32', 'M 30 62 L 58 62'],
	accents: ['M 30 50 L 70 50'],
};

/** « donné à un humain », « la personne qui travaille en agence » : une personne au casque. */
const HUMAIN: DefPicto = {
	traits: [cercle(50, 38, 14), buste(50, 38, 14, 26, 94)],
	accents: ['M 34 40 C 34 18 66 18 66 40', 'M 66 42 C 66 52 60 56 53 56'],
};

/** « ou répondu » : une bulle, la réponse cochée. */
const REPONDU: DefPicto = {
	traits: ['M 18 20 L 82 20 C 87 20 90 23 90 28 L 90 62 C 90 67 87 70 82 70 L 46 70 L 28 84 L 30 70 L 18 70 C 13 70 10 67 10 62 L 10 28 C 10 23 13 20 18 20 Z'],
	accents: ['M 34 45 L 45 56 L 66 35'],
};

/** « une question sur le planning » : la grille de la semaine, une case prise. */
const PLANNING: DefPicto = {
	traits: [rectArrondi(10, 16, 80, 70, 7), 'M 10 34 L 90 34', 'M 37 34 L 37 86', 'M 63 34 L 63 86', 'M 10 60 L 90 60'],
	pleins: ['M 41 38 L 59 38 L 59 56 L 41 56 Z'],
};

/** « connecté avec le logiciel métier » : une fenêtre de logiciel, en schéma (aucun écran réel). */
const LOGICIEL: DefPicto = {
	traits: [rectArrondi(8, 18, 84, 64, 7), 'M 8 32 L 92 32', 'M 20 48 L 56 48', 'M 20 60 L 70 60', 'M 20 72 L 46 72'],
	accents: ['M 16 25 L 17 25', 'M 24 25 L 25 25'],
};

/** « sur les factures aussi » : la facture, coin plié. */
const FACTURE: DefPicto = {
	traits: ['M 24 10 L 62 10 L 78 26 L 78 90 L 24 90 Z', 'M 62 10 L 62 26 L 78 26', 'M 34 42 L 66 42', 'M 34 54 L 66 54'],
	accents: ['M 46 72 L 66 72'],
};

/** Bulle d'une anecdote : trois points qui sautillent, comme quelqu'un qui va raconter. */
const BULLE: DefPicto = {
	traits: ['M 18 20 L 82 20 C 87 20 90 23 90 28 L 90 62 C 90 67 87 70 82 70 L 46 70 L 28 84 L 30 70 L 18 70 C 13 70 10 67 10 62 L 10 28 C 10 23 13 20 18 20 Z'],
};

// ---- petits mouvements ----------------------------------------------------------------------------------------------

/** Téléphone qui sonne : il vibre, les ondes orange pulsent ; « jusqua » l'arrête. */
const Sonnerie: React.FC<{quand: number; taille: number; jusqua?: number}> = ({quand, taille, jusqua = Infinity}) => {
	const frame = useCurrentFrame();
	const k = frame - quand;
	const actif = k >= 0 && frame < jusqua;
	const vibre = actif ? Math.sin(k * 2.2) * 7 * (0.6 + 0.4 * Math.abs(Math.sin(k / 9))) : 0;
	return (
		<div style={{position: 'relative', width: taille, height: taille, transform: `rotate(${vibre}deg)`}}>
			<Picto def={TELEPHONE} quand={quand - 14} taille={taille} />
			{actif ? (
				<svg viewBox="0 0 100 100" width={taille} height={taille} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{ONDES.map((d, i) => (
						<path key={i} d={d} fill="none" stroke={C.orange} strokeWidth={4.5} strokeLinecap="round" opacity={0.25 + 0.75 * Math.abs(Math.sin((k - (i % 2) * 4) / 6))} />
					))}
				</svg>
			) : null}
		</div>
	);
};

/** Une croix orange qui se trace (l'appel sans réponse). */
const Croix: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const a = avance(frame, quand, quand + 7);
	const b = avance(frame, quand + 4, quand + 11);
	if (frame < quand) {
		return null;
	}
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="#fff" stroke={C.orange} strokeWidth={7} opacity={borne(a * 2)} />
			<path d="M 32 32 L 68 68" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeDasharray={51} strokeDashoffset={51 * (1 - a)} />
			<path d="M 68 32 L 32 68" stroke={C.orange} strokeWidth={10} strokeLinecap="round" strokeDasharray={51} strokeDashoffset={51 * (1 - b)} />
		</svg>
	);
};

/** Une coche orange dans un rond (appel capté, dossier reçu). */
const Coche: React.FC<{quand: number; taille: number}> = ({quand, taille}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 260, 11);
	const t = avance(frame, quand + 3, quand + 12);
	if (frame < quand) {
		return null;
	}
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{overflow: 'visible', transform: `scale(${s})`}}>
			<circle cx={50} cy={50} r={46} fill={C.orange} />
			<path d="M 28 52 L 44 67 L 73 36" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={70 * (1 - t)} />
		</svg>
	);
};

// ---- 1. La question (titre dès l'image 0) ---------------------------------------------------------------------------
const SceneQuestion: Scene = () => {
	const frame = useCurrentFrame();
	const {at} = useTl();
	const {fps} = useVideoConfig();
	const tel = at('IA téléphoniques');
	const pourquoi = at('pourquoi');
	const anec = at('anecdote');
	const pq = ressort(frame, pourquoi, fps, 260, 10);
	return (
		<>
			<Question de="Les IA téléphoniques" a="à me raconter" />
			<Carte quand={Math.max(0, tel - 2)} x={72} y={700} largeur={200} hauteur={200}>
				<div style={{position: 'absolute', left: 30, top: 30}}>
					<Sonnerie quand={tel + 8} taille={140} />
				</div>
			</Carte>
			{frame >= pourquoi ? (
				<div style={{position: 'absolute', left: 226, top: 676, width: 60, height: 60, borderRadius: 30, background: C.orange, color: '#fff', font: `700 40px/60px ${POPPINS}`, textAlign: 'center', transform: `scale(${pq})`, boxShadow: '0 8px 20px rgba(246,116,43,.35)'}}>?</div>
			) : null}
			<Carte quand={anec - 4} x={296} y={700} largeur={200} hauteur={200} clic>
				<div style={{position: 'absolute', left: 25, top: 25}}>
					<Picto def={BULLE} quand={anec - 2} taille={150} />
					<svg viewBox="0 0 100 100" width={150} height={150} style={{position: 'absolute', inset: 0}}>
						{[34, 50, 66].map((x, i) => {
							const k = frame - anec - 8 - i * 4;
							const saut = k >= 0 ? Math.max(0, Math.sin(k / 4)) * 5 : 0;
							return k >= -2 ? <circle key={i} cx={x} cy={45 - saut} r={5} fill={C.orange} /> : null;
						})}
					</svg>
				</div>
			</Carte>
		</>
	);
};

// ---- 2. La dirigeante : la téléphonie, le temps, le déplacement -------------------------------------------------------

/** Calendrier : deux pages qui se détachent l'une après l'autre (on remonte le temps), aucune date écrite. */
const Calendrier: React.FC<{quand: number; tourne: number}> = ({quand, tourne}) => {
	const frame = useCurrentFrame();
	const page = (k: number) => {
		const p = avance(frame, tourne + k * 9, tourne + k * 9 + 12, Easing.in(Easing.cubic));
		if (p >= 1) {
			return null;
		}
		return (
			<div
				key={k}
				style={{
					position: 'absolute',
					left: 14 * 1.4,
					top: 40 * 1.4,
					width: 72 * 1.4,
					height: 48 * 1.4,
					background: k === 0 ? '#fff' : '#F1F5F9',
					border: `3px solid ${C.ardoise}`,
					borderRadius: 6,
					transformOrigin: '50% 0',
					transform: `perspective(300px) rotateX(${p * 100}deg) translateY(${-p * 6}px)`,
					opacity: 1 - p,
				}}
			/>
		);
	};
	const cases = [0, 1, 2, 3, 4, 5].map((i) => {
		const x = 24 + (i % 3) * 18;
		const y = 50 + Math.floor(i / 3) * 16;
		return <rect key={i} x={x} y={y} width={12} height={10} rx={2} fill={i === 0 ? C.orange : C.ligne} />;
	});
	return (
		<div style={{position: 'relative', width: 140, height: 140}}>
			<svg viewBox="0 0 100 100" width={140} height={140} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{frame >= tourne + 14 ? cases : null}
			</svg>
			<Picto def={CALENDRIER} quand={quand} taille={140} style={{position: 'absolute', inset: 0}} />
			{frame >= quand + 10 ? [1, 0].map((k) => page(k)) : null}
		</div>
	);
};

const SceneDirigeante: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qSemaines = at('deux semaines');
	const qDir = at('dirigeante');
	const qTel = at('téléphonie');
	const qTemps = at("et qu'en plus"); // « que ça lui prenait du temps » est dit en plein écran : l'horloge arrive à la sortie
	const qDepl = at('en déplacement');
	const qAgence = at('son agence');
	const qRepondre = at('ne peut pas répondre');
	const tourne = Math.max(0, frame - qTemps - 4) / fps;
	const roule = avance(frame, qDepl, qDepl + 40, Easing.out(Easing.cubic));
	const route = (frame - qDepl) * 3;
	const ligne3 = doux(frame, qRepondre + 6, fps, 12);
	return (
		<>
			<Titre texte="Une *dirigeante*|d'agence." debut={debut} />
			<Carte quand={at('plus tard')} x={72} y={300} largeur={190} hauteur={190}>
				<div style={{position: 'absolute', left: 25, top: 25}}>
					<Calendrier quand={at('plus tard') + 2} tourne={qSemaines} />
				</div>
			</Carte>
			<Carte quand={qDir} x={286} y={300} largeur={722} hauteur={190} clic>
				<div style={{position: 'absolute', left: 20, top: 20}}>
					<Picto def={DIRIGEANTE} quand={qDir + 2} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 48, opacity: doux(frame, qTel - 4, fps, 12)}}>
					<div style={etiquette}>La téléphonie</div>
				</div>
				<div style={{position: 'absolute', right: 34, top: 30}}>
					{frame >= qTel - 6 ? <Sonnerie quand={qTel + 4} taille={130} /> : null}
				</div>
			</Carte>
			<Carte quand={qTemps} x={72} y={514} largeur={936} hauteur={190}>
				<div style={{position: 'absolute', left: 22, top: 17}}>
					<Horloge heures={9 + tourne * 3} taille={156} trainee={Math.min(tourne * 3, 11.9)} />
				</div>
				<div style={{position: 'absolute', left: 206, top: 50, ...etiquette}}>
					Ça lui prenait <span style={{color: C.orange}}>du temps</span>
				</div>
			</Carte>
			<Carte quand={qDepl} x={72} y={728} largeur={456} hauteur={180}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 132, height: 4, background: `repeating-linear-gradient(90deg, ${C.ligne} 0 26px, transparent 26px 44px)`, backgroundPosition: `${-route}px 0`}} />
				<div style={{position: 'absolute', left: -120 + roule * 136, top: 22}}>
					<Picto def={VOITURE} quand={qDepl + 2} taille={124} />
				</div>
				<div style={{position: 'absolute', left: 172, top: 46, ...etiquette, fontSize: 38}}>
					En<br />déplacement
				</div>
			</Carte>
			<Carte quand={qAgence} x={552} y={728} largeur={456} hauteur={180}>
				<div style={{position: 'absolute', left: 18, top: 22}}>
					<Picto def={AGENCE} quand={qAgence + 2} taille={124} />
				</div>
				<div style={{position: 'absolute', left: 96, top: 18}}>
					<Croix quand={qRepondre + 4} taille={58} />
				</div>
				{frame >= qRepondre + 4 ? <Clic quand={qRepondre + 4} /> : null}
				<div style={{position: 'absolute', left: 168, top: 46, ...etiquette, fontSize: 38, opacity: ligne3, transform: `translateY(${(1 - ligne3) * 12}px)`}}>
					Ne peut pas<br />répondre
				</div>
			</Carte>
		</>
	);
};

// ---- 3. L'assistante sociale partie ailleurs ------------------------------------------------------------------------
const AS = {x: 540, y: 500}; // bas de la carte de l'assistante sociale
const SON = {x: 270, y: 660}; // haut de la carte « Son agence »
const AUTRE = {x: 810, y: 660}; // haut de la carte « Une autre agence »

const ScenePerdu: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qContacts = at('contacts');
	const qAS = at("d'assistante sociale");
	const qSortie = at('et du coup'); // sortie du plein écran « parce qu'en fait elle n'a pas répondu »
	const qVoir = at('est allée voir');
	const qAutre = at('une autre agence');
	// l'appel vers son agence : un trait pointillé qui se trace et le téléphone qui sonne ; après le plein écran, la croix,
	// puis le dossier de l'assistante sociale part vers l'autre agence
	const trait1 = avance(frame, qAS - 2, qAS + 14);
	const trait2 = avance(frame, qVoir, qAutre + 6);
	const voyage = avance(frame, qVoir, qAutre + 10, Easing.inOut(Easing.cubic));
	const lx = (a: {x: number; y: number}, b: {x: number; y: number}, p: number) => ({x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p});
	const fin1 = lx(AS, SON, trait1);
	const fin2 = lx(AS, AUTRE, trait2);
	const dossier = lx(AS, {x: AUTRE.x, y: AUTRE.y + 40}, voyage);
	const arrive = frame >= qAutre + 10;
	return (
		<>
			<Titre texte="Elle avait perdu|des *contacts*." debut={debut} />
			<svg width={1080} height={960} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{trait1 > 0 ? <line x1={AS.x} y1={AS.y} x2={fin1.x} y2={fin1.y} stroke={C.grisClair} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" /> : null}
				{trait2 > 0 ? (
					<>
						<line x1={AS.x} y1={AS.y} x2={fin2.x} y2={fin2.y} stroke={C.orange} strokeWidth={7} strokeLinecap="round" />
						{trait2 >= 1 ? <path d={`M ${AUTRE.x - 26} ${AUTRE.y - 34} L ${AUTRE.x + 2} ${AUTRE.y - 4} L ${AUTRE.x + 12} ${AUTRE.y - 44}`} fill="none" stroke={C.orange} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</>
				) : null}
			</svg>
			<Carte quand={qContacts - 6} x={272} y={300} largeur={536} hauteur={200} clic>
				<div style={{position: 'absolute', left: 22, top: 25}}>
					<Picto def={ASSISTANTE} quand={qContacts - 4} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 50, ...etiquette, fontSize: 42}}>
					Assistante<br />sociale
				</div>
			</Carte>
			<Carte quand={qAS} x={72} y={660} largeur={400} hauteur={240}>
				<div style={{position: 'absolute', left: 30, top: 24}}>
					<Picto def={AGENCE} quand={qAS + 2} taille={130} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 30}}>
					{frame < qSortie ? <Sonnerie quand={qAS + 6} taille={110} jusqua={qSortie} /> : <Croix quand={qSortie} taille={110} />}
				</div>
				{frame >= qSortie ? <Clic quand={qSortie} /> : null}
				<div style={{position: 'absolute', left: 30, top: 168, ...etiquette, fontSize: 38, color: C.gris}}>Son agence</div>
			</Carte>
			<Carte quand={qAutre} x={608} y={660} largeur={400} hauteur={240} clic style={{border: `4px solid ${C.orange}`}}>
				<div style={{position: 'absolute', left: 30, top: 24}}>
					<Picto def={AGENCE} quand={qAutre + 2} taille={130} />
				</div>
				<div style={{position: 'absolute', left: 200, top: 40}}>{arrive ? <Coche quand={qAutre + 10} taille={90} /> : null}</div>
				<div style={{position: 'absolute', left: 30, top: 168, ...etiquette, fontSize: 38}}>Une autre agence</div>
			</Carte>
			{frame >= qVoir && !arrive ? (
				<div style={{position: 'absolute', left: dossier.x - 50, top: dossier.y - 50, transform: `rotate(${Math.sin(voyage * Math.PI) * -8}deg) scale(${1 - 0.25 * voyage})`}}>
					<div style={{width: 100, height: 100, background: '#fff', borderRadius: 20, boxShadow: C.ombre}}>
						<Picto def={DOSSIER} quand={qVoir - 6} taille={100} duree={8} />
					</div>
				</div>
			) : null}
		</>
	);
};

// ---- 4. Chaque appel est capté : urgence, besoin, humain ou réponse ---------------------------------------------------
const SceneCapte: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qUrg = at('urgence');
	const qBes = at('son besoin');
	const qHum = at('un humain');
	const qRep = at('ou répondu');
	const qPlan = at('planning');
	const qLog = at('logiciel métier');
	const qFact = at('factures');
	const lien = avance(frame, qLog + 4, qLog + 20);
	const item = (n: number, quand: number, y: number, texte: string) => {
		const s = doux(frame, quand, fps, 12);
		return (
			<div style={{position: 'absolute', left: 230, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: s, transform: `translateX(${(1 - s) * 30}px)`}}>
				<Pastille n={n} quand={quand} />
				<div style={{...etiquette, fontSize: 42}}>{texte}</div>
			</div>
		);
	};
	const pulse = (frame - debut) % 36;
	return (
		<>
			<Titre texte="Chaque appel|est *capté*." debut={debut} />
			<Carte quand={debut + 4} x={72} y={300} largeur={936} hauteur={190}>
				<div style={{position: 'absolute', left: 24, top: 25, width: 140, height: 140}}>
					<div style={{position: 'absolute', inset: 0, borderRadius: 70, border: `4px solid ${C.orange}`, transform: `scale(${0.8 + pulse / 60})`, opacity: Math.max(0, 0.6 - pulse / 50)}} />
					<Picto def={TELEPHONE} quand={debut + 4} taille={140} />
					<div style={{position: 'absolute', right: -6, bottom: 2}}>
						<Coche quand={debut + 14} taille={54} />
					</div>
				</div>
				{item(1, qUrg, 30, 'Son urgence')}
				{frame >= qUrg ? <Clic quand={qUrg} /> : null}
				{item(2, qBes, 104, 'Son besoin')}
			</Carte>
			<Carte quand={qHum} x={72} y={514} largeur={456} hauteur={190} clic>
				<div style={{position: 'absolute', left: 18, top: 20}}>
					<Picto def={HUMAIN} quand={qHum + 2} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 186, top: 48, ...etiquette, fontSize: 42}}>
					À un<br />humain
				</div>
			</Carte>
			<Carte quand={qRep} x={552} y={514} largeur={456} hauteur={190}>
				<div style={{position: 'absolute', left: 18, top: 20}}>
					<Picto def={REPONDU} quand={qRep + 2} taille={150} />
				</div>
				<div style={{position: 'absolute', left: 190, top: 70, ...etiquette, fontSize: 42}}>Répondu</div>
			</Carte>
			{/* le logiciel métier relié au planning (à gauche) et aux factures (à droite) : deux traits orange qui se tracent */}
			<svg width={1080} height={960} style={{position: 'absolute', inset: 0}}>
				{lien > 0 ? <line x1={410} y1={818} x2={410 - (410 - 332) * lien} y2={818} stroke={C.orange} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12" /> : null}
				{frame >= qFact ? (
					<line x1={670} y1={818} x2={670 + (748 - 670) * avance(frame, qFact, qFact + 12)} y2={818} stroke={C.orange} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12" />
				) : null}
			</svg>
			<Carte quand={qPlan} x={72} y={728} largeur={260} hauteur={180}>
				<div style={{position: 'absolute', left: 75, top: 14}}>
					<Picto def={PLANNING} quand={qPlan + 2} taille={110} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', ...etiquette, fontSize: 34}}>Le planning</div>
			</Carte>
			<Carte quand={qLog} x={410} y={728} largeur={260} hauteur={180} clic style={{border: `4px solid ${C.orange}`}}>
				<div style={{position: 'absolute', left: 71, top: 12}}>
					<Picto def={LOGICIEL} quand={qLog + 2} taille={110} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 126, textAlign: 'center', ...etiquette, fontSize: 32}}>Logiciel métier</div>
			</Carte>
			<Carte quand={qFact} x={748} y={728} largeur={260} hauteur={180}>
				<div style={{position: 'absolute', left: 75, top: 14}}>
					<Picto def={FACTURE} quand={qFact + 2} taille={110} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', ...etiquette, fontSize: 34}}>Les factures</div>
			</Carte>
		</>
	);
};

export const video: Video = {
	id: 'assistante-sociale',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'Typiquement', Scene: SceneDirigeante},
		{debut: "elle m'avait déjà dit", Scene: ScenePerdu},
		{debut: 'en fonction de son urgence', Scene: SceneCapte},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};
