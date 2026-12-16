import React from 'react';
import {interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MARGE, POPPINS} from '../moteur/charte.ts';
import {useTl} from '../moteur/contexte.tsx';
import {trouver, analyser} from '../moteur/reperes.ts';

/**
 * La question posée hors champ, écrite en haut dès l'image 0 (guide) : étiquette « La question », texte gris qui se remplit
 * en ardoise au fil de la voix, mot à mot (les mots clés en orange), avec une petite montée de chaque mot.
 * de / a : premiers et derniers mots de la question (repères).
 */
export const Question: React.FC<{de: string; a: string; taille?: number}> = ({de, a, taille = 66}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {tl} = useTl();
	const i = trouver(analyser(de).phrase, tl.mots);
	const j0 = trouver(analyser(a).phrase, tl.mots);
	if (i === null || j0 === null) {
		throw new Error(`Question : repère introuvable (« ${de} » / « ${a} »)`);
	}
	const j = j0 + analyser(a).phrase.split(/\s+/).length - 1;
	const mots = tl.mots.slice(i, j + 1);
	return (
		<div style={{position: 'absolute', left: MARGE, right: MARGE, top: 92}}>
			<div
				style={{
					display: 'inline-block',
					background: C.ardoise,
					color: '#fff',
					borderRadius: 12,
					padding: '10px 24px',
					font: `600 34px/1.2 ${POPPINS}`,
					marginBottom: 40,
				}}
			>
				La question
			</div>
			<div style={{font: `700 ${taille}px/1.22 ${POPPINS}`, letterSpacing: -1}}>
				{mots.map((m, k) => {
					const f = Math.round(m.t * fps);
					const p = interpolate(frame, [f - 1, f + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					const cible = m.cle ? C.orange : C.ardoise;
					return (
						<span
							key={k}
							style={{
								display: 'inline-block',
								marginRight: '0.24em',
								color: interpolateColors(p, [0, 1], [C.grisClair, cible]),
								transform: `translateY(${-6 * Math.sin(p * Math.PI)}px)`,
							}}
						>
							{m.mot}
						</span>
					);
				})}
			</div>
		</div>
	);
};
