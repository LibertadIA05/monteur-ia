import {evolvePath} from '@remotion/paths';
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../moteur/charte.ts';
import {avance} from './ressorts.ts';

/** vb : taille du viewBox (100 pour les pictos dessinés ici, 24 pour Lucide) ; trait : épaisseur propre au picto, en unités de son viewBox. */
export type DefPicto = {traits: string[]; accents?: string[]; pleins?: string[]; vb?: number; trait?: number};

/**
 * Pictogramme dessiné en direct : chaque trait se trace (0,45 s, décalés de 3 images), puis les accents orange,
 * puis les formes pleines (orange, fondu). Trait ardoise #1E293B, bouts arrondis, viewBox 100 x 100 (24 pour Lucide, motion/lucide.ts).
 * `epaisseur` en unités de 100 ; sans elle, l'épaisseur du picto (`trait`), sinon 4,5.
 */
export const Picto: React.FC<{
	def: DefPicto;
	quand: number;
	taille: number;
	duree?: number;
	epaisseur?: number;
	couleur?: string;
	style?: React.CSSProperties;
}> = ({def, quand, taille, duree = 14, epaisseur, couleur = C.ardoise, style}) => {
	const frame = useCurrentFrame();
	const vb = def.vb ?? 100;
	const largeurTrait = epaisseur !== undefined ? (epaisseur * vb) / 100 : (def.trait ?? (4.5 * vb) / 100);
	const n = def.traits.length;
	const debutAccents = quand + n * 3 + Math.round(duree * 0.6);
	const debutPleins = debutAccents + (def.accents?.length ?? 0) * 3 + Math.round(duree * 0.5);
	const trace = (d: string, debut: number, coul: string, k: string) => {
		const p = avance(frame, debut, debut + duree);
		if (p <= 0) {
			return null;
		}
		const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
		return (
			<path
				key={k}
				d={d}
				fill="none"
				stroke={coul}
				strokeWidth={largeurTrait}
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeDasharray={strokeDasharray}
				strokeDashoffset={strokeDashoffset}
			/>
		);
	};
	return (
		<svg viewBox={`0 0 ${vb} ${vb}`} width={taille} height={taille} style={{overflow: 'visible', ...style}}>
			{def.pleins?.map((d, i) => (
				<path
					key={`p${i}`}
					d={d}
					fill={C.orange}
					opacity={interpolate(frame, [debutPleins, debutPleins + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
				/>
			))}
			{def.traits.map((d, i) => trace(d, quand + i * 3, couleur, `t${i}`))}
			{def.accents?.map((d, i) => trace(d, debutAccents + i * 3, C.orange, `a${i}`))}
		</svg>
	);
};

// ---- formes de base (viewBox 100 x 100) ----
export const cercle = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
export const rectArrondi = (x: number, y: number, w: number, h: number, r: number) =>
	`M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
