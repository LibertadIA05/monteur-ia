import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, DB, gainDb} from '../moteur/charte.ts';
import {borne, ressort} from './ressorts.ts';

/** Clic léger, nettement sous la voix (guide : sur les apparitions importantes seulement). */
export const Clic: React.FC<{quand: number}> = ({quand}) => (
	<Sequence from={quand} durationInFrames={15} layout="none">
		<Audio src={staticFile('sons/clic.wav')} volume={gainDb(DB.clic)} />
	</Sequence>
);

/**
 * Carte blanche qui arrive par un ressort : elle monte de 70 px, grandit de 92 à 100 %, son ombre s'installe.
 * Positionnée en absolu (x, y, largeur, hauteur) dans la zone du haut.
 */
export const Carte: React.FC<{
	quand: number;
	x: number;
	y: number;
	largeur: number;
	hauteur: number;
	clic?: boolean;
	depuis?: 'bas' | 'droite';
	style?: React.CSSProperties;
	children?: React.ReactNode;
}> = ({quand, x, y, largeur, hauteur, clic, depuis = 'bas', style, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand, fps);
	if (frame < quand) {
		return null;
	}
	const dx = depuis === 'droite' ? (1 - s) * 140 : 0;
	const dy = depuis === 'bas' ? (1 - s) * 70 : 0;
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: x,
					top: y,
					width: largeur,
					height: hauteur,
					background: C.carte,
					borderRadius: 28,
					boxShadow: `0 ${18 * s}px ${40 * s}px rgba(15,23,42,${0.08 * s}), 0 3px 8px rgba(15,23,42,${0.06 * s})`,
					opacity: borne(s * 1.6),
					transform: `translate(${dx}px, ${dy}px) scale(${0.92 + 0.08 * s})`,
					overflow: 'hidden',
					...style,
				}}
			>
				{children}
			</div>
			{clic ? <Clic quand={quand} /> : null}
		</>
	);
};

/** Pastille numérotée orange (le guide : dès que Martin donne une liste). */
export const Pastille: React.FC<{n: number; quand: number; taille?: number; style?: React.CSSProperties}> = ({n, quand, taille = 56, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = ressort(frame, quand + 3, fps, 260, 11);
	return (
		<div
			style={{
				width: taille,
				height: taille,
				borderRadius: taille / 2,
				background: C.orange,
				color: '#fff',
				font: `700 ${taille * 0.52}px/${taille}px Poppins, sans-serif`,
				textAlign: 'center',
				transform: `scale(${s})`,
				...style,
			}}
		>
			{n}
		</div>
	);
};
