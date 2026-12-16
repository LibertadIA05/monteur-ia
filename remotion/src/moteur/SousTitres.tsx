import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, POPPINS} from './charte.ts';
import {useTl} from './contexte.tsx';

/**
 * Sous-titres du guide. Partage : sur la couture, centrés, Poppins Bold capitales blanc dans une boîte ardoise, 2-3 mots,
 * le mot dit passe en orange avec un petit rebond puis redevient blanc ; le mot clé reste orange.
 * Moment plein écran : 1 à 3 mots, Poppins Bold blanc 80 px, casse normale, sans boîte, vers 63 % de la hauteur, ombre douce,
 * mot clé orange, pop de 0,1 s. Rien sur le plan de fin.
 */
export const SousTitres: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {tl} = useTl();
	if (frame >= tl.fin) {
		return null;
	}
	const t = frame / fps;
	const g = tl.groupes.find((x) => t >= x.debut && t < x.fin);
	if (!g) {
		return null;
	}
	const debut = Math.round(g.debut * fps);
	const mots = g.mots.map((k) => tl.mots[k]);
	if (g.plein) {
		const s = interpolate(frame - debut, [0, 3], [0.82, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<div style={{position: 'absolute', left: 0, right: 0, top: Math.round(tl.hauteur * 0.63) - 50, display: 'flex', justifyContent: 'center'}}>
				<div
					style={{
						font: `700 80px/1.15 ${POPPINS}`,
						color: '#fff',
						whiteSpace: 'nowrap',
						transform: `scale(${s})`,
						opacity: interpolate(frame - debut, [0, 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						textShadow: '0 4px 18px rgba(15,23,42,.45), 0 1px 3px rgba(15,23,42,.55)',
					}}
				>
					{mots.map((m, k) => (
						<React.Fragment key={k}>
							<span style={{color: m.cle ? C.orange : '#fff'}}>{m.mot}</span>
							{k < mots.length - 1 ? ' ' : null}
						</React.Fragment>
					))}
				</div>
			</div>
		);
	}
	const pop = spring({frame: frame - debut, fps, config: {damping: 16, stiffness: 320, mass: 0.6}});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: tl.haut - 36, display: 'flex', justifyContent: 'center', zIndex: 5}}>
			<div
				style={{
					background: C.ardoise,
					borderRadius: 12,
					padding: '8px 20px',
					font: `700 42px/1.15 ${POPPINS}`,
					color: '#fff',
					whiteSpace: 'nowrap',
					letterSpacing: 0.3,
					wordSpacing: '0.08em',
					textTransform: 'uppercase',
					transform: `translateY(${(1 - pop) * 10}px) scale(${0.88 + 0.12 * pop})`,
					opacity: Math.min(1, pop * 2),
					boxShadow: '0 8px 22px rgba(15,23,42,.22)',
				}}
			>
				{mots.map((m, k) => {
					const f = Math.round(m.t * fps);
					const dit = frame >= f && t < m.fin;
					// petit rebond : le mot monte de 7 px et grossit à peine (sans empiéter sur ses voisins), puis se repose
					const rebond = interpolate(frame - f, [0, 3, 7], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					return (
						<React.Fragment key={k}>
							<span
								style={{
									display: 'inline-block',
									color: m.cle || dit ? C.orange : '#fff',
									transformOrigin: '50% 100%',
									transform: dit ? `translateY(${-7 * rebond}px) scale(${1 + 0.05 * rebond})` : undefined,
								}}
							>
								{m.mot}
							</span>
							{k < mots.length - 1 ? ' ' : null}
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};
