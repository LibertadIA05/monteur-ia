import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MARGE, POPPINS} from '../moteur/charte.ts';
import {avance, doux} from './ressorts.ts';

type Mot = {texte: string; orange: boolean};

/** "Une assistance|*pour ce soir*." -> lignes de mots ; *…* = orange, | = saut de ligne. */
export const decouper = (texte: string): Mot[][] =>
	texte.split('|').map((ligne) => {
		const mots: Mot[] = [];
		for (const part of ligne.split(/(\*[^*]+\*)/)) {
			const orange = part.startsWith('*') && part.endsWith('*') && part.length > 1;
			const brut = orange ? part.slice(1, -1) : part;
			for (const t of brut.split(/\s+/).filter(Boolean)) {
				if (mots.length && /^[.,;:!?…]+$/.test(t)) {
					mots[mots.length - 1].texte += t;
				} else {
					mots.push({texte: t, orange});
				}
			}
		}
		return mots;
	});

/**
 * Titre de chapitre, aligné à gauche, mot à mot : chaque mot monte, passe du flou au net, un trait orange se dessine
 * sous les mots orange. instant = visible dès l'image du début (premier chapitre : le titre est là dès l'image 0).
 */
export const Titre: React.FC<{texte: string; debut: number; instant?: boolean; taille?: number; haut?: number}> = ({
	texte,
	debut,
	instant,
	taille = 80,
	haut = 92,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const lignes = decouper(texte);
	let rang = 0;
	return (
		<div style={{position: 'absolute', left: MARGE, right: MARGE, top: haut, font: `700 ${taille}px/1.12 ${POPPINS}`, letterSpacing: -1.5, color: C.ardoise}}>
			{lignes.map((mots, l) => (
				<div key={l} style={{whiteSpace: 'nowrap'}}>
					{mots.map((m, i) => {
						const d = debut + rang++ * 2;
						const s = instant ? 1 : doux(frame, d, fps, 14);
						const trait = avance(frame, d + 8, d + 22);
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									position: 'relative',
									marginRight: '0.24em',
									color: m.orange ? C.orange : C.ardoise,
									opacity: s,
									transform: `translateY(${(1 - s) * 0.45}em)`,
									filter: s < 0.999 ? `blur(${(1 - s) * 10}px)` : undefined,
								}}
							>
								{m.texte}
								{m.orange ? (
									<span
										style={{
											position: 'absolute',
											left: 0,
											bottom: '0.02em',
											height: Math.max(5, taille * 0.07),
											width: `${trait * 100}%`,
											background: C.orange,
											borderRadius: 4,
											opacity: 0.35,
										}}
									/>
								) : null}
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
};
