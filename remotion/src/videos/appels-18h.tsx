// « Les appels de 18 h » : interview au studio, rush DJI 0010 de 645 à 703 s (08/12/2026).
// Guide : Monteur IA/Studio-2026-12-08/appels-18h/guide.json. Chiffres à l'écran : seulement ceux que Martin dit (17h30, 18h, 19h).
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, INTER, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import type {Scene, Video} from '../moteur/types.ts';
import {Carte, Clic, Pastille} from '../motion/Carte.tsx';
import {Horloge} from '../motion/Horloge.tsx';
import {Picto} from '../motion/Picto.tsx';
import {AGENCE, CLIENT_QUI_PART, COEUR, LUNE, MALLETTE, MERE, ONDES, PERSONNES, TELEPHONE, VOLANT} from '../motion/pictos.ts';
import {Question} from '../motion/Question.tsx';
import {avance, borne, doux, ressort} from '../motion/ressorts.ts';
import {Titre} from '../motion/Titre.tsx';

const etiquette: React.CSSProperties = {font: `600 46px/1.1 ${POPPINS}`, color: C.ardoise, letterSpacing: -0.5};
const petit: React.CSSProperties = {font: `500 30px/1.25 ${INTER}`, color: C.gris};

/** Ondes d'un téléphone qui sonne : arcs orange qui pulsent, et le téléphone qui vibre. */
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

// ---- 1. La question (titre dès l'image 0) -------------------------------------------------------------------------
const SceneQuestion: Scene = () => {
	const {at} = useTl();
	const vocale = at("l'IA vocale");
	return (
		<>
			<Question de="Et c'est quoi" a="l'IA vocale" />
			<Carte quand={vocale - 4} x={808} y={688} largeur={200} hauteur={200}>
				<div style={{position: 'absolute', left: 30, top: 30}}>
					<Sonnerie quand={vocale + 6} taille={140} />
				</div>
			</Carte>
		</>
	);
};

// ---- 2. Les trois peurs ------------------------------------------------------------------------------------------
const Coeur: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = ressort(frame, quand, fps, 260, 10);
	const casse = avance(frame, quand + 26, quand + 40, Easing.out(Easing.back(2)));
	const gauche = 'M 50 56 C 37 47 33 39 37 32 C 41 26 47 27 50 33 L 46 40 L 53 46 L 48 51 Z';
	const droite = 'M 50 56 C 63 47 67 39 63 32 C 59 26 53 27 50 33 L 46 40 L 53 46 L 48 51 Z';
	if (frame < quand) {
		return null;
	}
	return (
		<svg viewBox="0 0 100 100" width={130} height={130} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<g style={{transformOrigin: '50px 44px', transform: `scale(${pop})`}}>
				{casse <= 0 ? <path d={COEUR} fill={C.orange} /> : null}
				{casse > 0 ? (
					<>
						<path d={gauche} fill={C.orange} style={{transformOrigin: '50px 56px', transform: `translate(${-7 * casse}px, ${3 * casse}px) rotate(${-16 * casse}deg)`}} />
						<path d={droite} fill={C.orange} style={{transformOrigin: '50px 56px', transform: `translate(${7 * casse}px, ${3 * casse}px) rotate(${16 * casse}deg)`}} />
					</>
				) : null}
			</g>
		</svg>
	);
};

const ScenePeurs: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const q1 = at('déshumaniser');
	const q2 = at('ne pas contrôler');
	const q3 = at('perdre des clients');
	const q3b = at("parce qu'on croit");
	const vacille = frame > q2 + 22 ? 15 * Math.sin(((frame - q2) / fps) * Math.PI * 2.4) * borne((frame - q2 - 22) / 12) : 0;
	const depart = avance(frame, q3 + 34, q3 + 56);
	const sous = doux(frame, q3b, fps, 12);
	const ligne = (n: number, quand: number, y: number, picto: React.ReactNode, texte: string, extra?: React.ReactNode) => (
		<Carte quand={quand} x={72} y={y} largeur={936} hauteur={184} clic>
			<Pastille n={n} quand={quand} style={{position: 'absolute', left: 30, top: 64}} />
			<div style={{position: 'absolute', left: 112, top: 27, width: 130, height: 130}}>{picto}</div>
			<div style={{position: 'absolute', left: 278, top: extra ? 38 : 62, right: 30}}>
				<div style={etiquette}>{texte}</div>
				{extra}
			</div>
		</Carte>
	);
	return (
		<>
			<Titre texte="La *peur* de…" debut={debut} />
			{ligne(1, q1, 250,
				<>
					<Picto def={PERSONNES} quand={q1 + 2} taille={130} />
					<Coeur quand={q1 + 16} />
				</>,
				'Déshumaniser',
			)}
			{ligne(2, q2, 456,
				<div style={{transform: `rotate(${vacille}deg)`}}>
					<Picto def={VOLANT} quand={q2 + 2} taille={130} />
				</div>,
				'Ne pas contrôler',
			)}
			{ligne(3, q3, 662,
				<div style={{transform: `translateX(${depart * 26}px)`, opacity: 1 - depart * 0.55}}>
					<Picto def={CLIENT_QUI_PART} quand={q3 + 2} taille={130} />
				</div>,
				'Perdre des clients',
				<div style={{...petit, marginTop: 8, opacity: sous, transform: `translateY(${(1 - sous) * 14}px)`}}>Parce qu'on croit que c'est une IA.</div>,
			)}
		</>
	);
};

// ---- 3. Pour ce soir : l'axe des heures --------------------------------------------------------------------------
const AXE = {x0: 60, x1: 876, y: 222};
const position = (p: number) => AXE.x0 + (AXE.x1 - AXE.x0) * p;
const HEURES = {h1730: 0.12, h18: 0.37, h19: 0.87};

const Marque: React.FC<{quand: number; p: number; texte: string}> = ({quand, p, texte}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps, 240, 12);
	if (frame < quand) {
		return null;
	}
	const x = position(p);
	return (
		<>
			<div style={{position: 'absolute', left: x - 9, top: AXE.y - 9, width: 18, height: 18, borderRadius: 9, background: C.ardoise, transform: `scale(${s})`}} />
			<div style={{position: 'absolute', left: x - 120, width: 240, top: AXE.y + 48, textAlign: 'center', font: `700 38px/1 ${POPPINS}`, color: C.ardoise, opacity: borne(s * 1.5), transform: `translateY(${(1 - s) * 16}px)`}}>
				{texte}
			</div>
		</>
	);
};

const SceneCeSoir: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qMere = at('une assistance pour sa mère');
	const qSoir = at('ce soir');
	const qAppel = at('Il va vous appeler');
	const qAxe = at('il est 19h');
	const q19 = at('19h');
	const q18 = at('ou même 18h');
	const q1730 = at('ferment à 17h30');
	const qBoulot = at('sort du boulot');
	const qRappel = at('rappeler');
	// le curseur de l'appel : arrive sur 19h, revient sur 18h
	const arrivee = ressort(frame, q19, fps, 200, 15);
	const retour = ressort(frame, q18 + 4, fps, 120, 14);
	const pCurseur = HEURES.h19 + (HEURES.h18 - HEURES.h19) * retour;
	const bande = avance(frame, q1730 + 6, q1730 + 26, Easing.out(Easing.cubic));
	const ferme = ressort(frame, q1730 + 14, fps, 220, 11);
	const pulse = frame >= qRappel ? (frame - qRappel) % 24 : -1;
	return (
		<>
			<Titre texte="Une assistance|*pour ce soir*." debut={debut} />
			<Carte quand={qMere} x={72} y={300} largeur={456} hauteur={206} clic>
				<div style={{position: 'absolute', left: 22, top: 33}}>
					<Picto def={MERE} quand={qMere + 2} taille={140} />
				</div>
				<div style={{position: 'absolute', left: 184, top: 44, ...etiquette, fontSize: 42}}>Pour<br />sa mère</div>
				<div style={{position: 'absolute', right: 22, top: 18}}>
					<Picto def={LUNE} quand={qSoir} taille={64} />
				</div>
			</Carte>
			<Carte quand={qAppel} x={552} y={300} largeur={456} hauteur={206} clic>
				<div style={{position: 'absolute', left: 18, top: 33}}>
					<Sonnerie quand={qAppel + 10} taille={140} jusqua={qAxe + 12} />
				</div>
				<div style={{position: 'absolute', left: 178, top: 44, ...etiquette, fontSize: 42}}>Il va vous<br />appeler</div>
			</Carte>
			<Carte quand={qAxe} x={72} y={530} largeur={936} hauteur={360}>
				{/* fermé : bande grise hachurée de 17h30 au bout de l'axe */}
				<div
					style={{
						position: 'absolute',
						left: position(HEURES.h1730),
						top: AXE.y - 22,
						height: 44,
						width: (AXE.x1 - position(HEURES.h1730)) * bande,
						borderRadius: 10,
						background: `repeating-linear-gradient(135deg, ${C.ligne} 0 12px, #F1F5F9 12px 24px)`,
					}}
				/>
				<svg width={936} height={360} style={{position: 'absolute', inset: 0}}>
					<line x1={AXE.x0} y1={AXE.y} x2={AXE.x0 + (AXE.x1 - AXE.x0) * avance(frame, qAxe + 4, qAxe + 20)} y2={AXE.y} stroke={C.ardoise} strokeWidth={5} strokeLinecap="round" />
				</svg>
				<Marque quand={q19} p={HEURES.h19} texte="19h" />
				<Marque quand={q18} p={HEURES.h18} texte="18h" />
				<Marque quand={q1730} p={HEURES.h1730} texte="17h30" />
				{/* l'agence qui ferme, et son écriteau */}
				<div style={{position: 'absolute', left: position(HEURES.h1730) - 55, top: 52}}>
					<Picto def={AGENCE} quand={q1730} taille={110} />
					{frame >= q1730 + 14 ? (
						<div
							style={{
								position: 'absolute',
								left: 22,
								top: 64,
								background: C.orange,
								color: '#fff',
								borderRadius: 8,
								padding: '2px 10px',
								font: `700 24px/1.2 ${POPPINS}`,
								transformOrigin: '50% 0',
								transform: `perspective(300px) rotateX(${(1 - ferme) * -90}deg)`,
							}}
						>
							Fermé
						</div>
					) : null}
				</div>
				{frame >= q1730 + 14 ? <Clic quand={q1730 + 14} /> : null}
				<div style={{position: 'absolute', left: position(HEURES.h18) - 50, top: 60}}>
					<Picto def={MALLETTE} quand={qBoulot} taille={100} />
				</div>
				{/* l'appel : un rond orange qui glisse sur l'axe, puis sonne dans la zone fermée */}
				{frame >= q19 ? (
					<div style={{position: 'absolute', left: position(pCurseur) - 30, top: AXE.y - 30, width: 60, height: 60, transform: `scale(${arrivee})`}}>
						{pulse >= 0 ? (
							<div
								style={{
									position: 'absolute',
									inset: 0,
									borderRadius: 34,
									border: `4px solid ${C.orange}`,
									transform: `scale(${1 + pulse / 14})`,
									opacity: 1 - pulse / 24,
								}}
							/>
						) : null}
						<div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.orange, boxShadow: '0 8px 20px rgba(246,116,43,.35)'}}>
							<svg viewBox="0 0 100 100" width={60} height={60}>
								<path d="M 36 26 C 30 26 26 32 28 40 C 32 56 44 68 60 72 C 68 74 74 70 74 64 L 74 58 L 62 54 L 56 60 C 48 56 44 52 40 44 L 46 38 L 42 26 Z" fill="#fff" />
							</svg>
						</div>
					</div>
				) : null}
			</Carte>
		</>
	);
};

// ---- 4. Répondre à n'importe quelle heure ------------------------------------------------------------------------
const SceneReponse: Scene = ({debut}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {at} = useTl();
	const qRep = at('répondre');
	const qAppels = at("d'appels entrants");
	const tourne = Math.max(0, frame - qRep - 6) / fps;
	const heures = 18 + tourne * 4.2;
	return (
		<>
			<Titre texte="Répondre à n'importe|*quelle heure*." debut={debut} taille={72} />
			<Carte quand={qRep} x={72} y={300} largeur={440} hauteur={440}>
				<div style={{position: 'absolute', left: 30, top: 30}}>
					<Horloge heures={heures} taille={380} trainee={Math.min(tourne * 4.2, 11.9)} />
				</div>
			</Carte>
			{[0, 1, 2].map((k) => {
				const q = qAppels + k * 7;
				const pulse = Math.max(0, frame - q) % 30;
				return (
					<Carte key={k} quand={q} x={536} y={310 + k * 150} largeur={472} hauteur={130} depuis="droite" clic={k === 0}>
						<div style={{position: 'absolute', left: 16, top: 18}}>
							<Picto def={TELEPHONE} quand={q} taille={94} duree={10} />
						</div>
						<div style={{position: 'absolute', left: 116, top: 40, ...etiquette, fontSize: 40}}>Appel entrant</div>
						<div style={{position: 'absolute', right: 30, top: 53, width: 24, height: 24, borderRadius: 12, background: C.orange, boxShadow: `0 0 0 ${pulse / 2.5}px rgba(246,116,43,${0.35 - pulse / 90})`}} />
					</Carte>
				);
			})}
		</>
	);
};

export const video: Video = {
	id: 'appels-18h',
	chapitres: [
		{Scene: SceneQuestion},
		{debut: 'La peur de déshumaniser', Scene: ScenePeurs},
		{debut: 'On prend le cas', Scene: SceneCeSoir},
		{debut: 'Et justement', Scene: SceneReponse},
	],
	action: {avant: 'Commente', mot: 'DIAGNOSTIC', apres: '.'},
	motCle: {de: 0.8},
};

