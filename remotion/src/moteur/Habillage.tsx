import {CameraMotionBlur} from '@remotion/motion-blur';
import React from 'react';
import {Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ressort} from '../motion/ressorts.ts';
import {C, DB, gainDb, POPPINS} from './charte.ts';
import {useTl} from './contexte.tsx';

/** Barre orange fine qui avance : sur la couture en partage, tout en haut en plein écran et sur le plan de fin. */
export const Barre: React.FC = () => {
	const frame = useCurrentFrame();
	const {tl, enPlein} = useTl();
	const p = Math.min(1, (frame + 1) / tl.images);
	const haut = enPlein(frame) ? 0 : tl.haut - 4;
	return <div style={{position: 'absolute', left: 0, top: haut, height: 8, width: 1080 * p, background: C.orange, zIndex: 4}} />;
};

/**
 * Changement de chapitre (guide : balayage de la barre orange sur tout le haut, 0,3 s, avec un impact grave).
 * Le panneau orange couvre le haut à l'image du chapitre, puis découvre la nouvelle scène ; flou de bougé.
 */
export const Balayage: React.FC<{quand: number}> = ({quand}) => {
	const frame = useCurrentFrame();
	const {tl} = useTl();
	const k = frame - quand;
	if (k < -5 || k > 5) {
		return null;
	}
	const x = k <= 0
		? interpolate(k, [-5, 0], [-1150, 0], {easing: Easing.in(Easing.cubic)})
		: interpolate(k, [0, 5], [0, 1150], {easing: Easing.out(Easing.cubic)});
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: tl.haut, overflow: 'hidden', zIndex: 3}}>
			<CameraMotionBlur shutterAngle={200} samples={6}>
				<div style={{position: 'absolute', top: -40, left: x - 60, width: 1200, height: tl.haut + 80, background: C.orange, transform: 'skewX(-10deg)'}} />
			</CameraMotionBlur>
		</div>
	);
};

/** Bruitages d'un changement de chapitre : balayage 0,3 s avant (s'il y a un balayage visible), impact grave à l'image. */
export const SonChapitre: React.FC<{quand: number; balayage: boolean}> = ({quand, balayage}) => {
	const {fps} = useVideoConfig();
	const avant = Math.round(0.3 * fps);
	return (
		<>
			{balayage ? (
				<Sequence from={quand - avant} durationInFrames={30} layout="none">
					<Audio src={staticFile('sons/balayage.wav')} volume={gainDb(DB.balayage)} />
				</Sequence>
			) : null}
			<Sequence from={quand} durationInFrames={30} layout="none">
				<Audio src={staticFile('sons/impact.wav')} volume={gainDb(DB.impact)} />
			</Sequence>
		</>
	);
};

/** Plan de fin : plein écran sur Martin, logo 44 px en haut à gauche, une seule action dans le tiers bas. */
export const PlanDeFin: React.FC<{avant: string; mot: string; apres: string}> = ({avant, mot, apres}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {tl} = useTl();
	if (frame < tl.fin) {
		return null;
	}
	const logo = ressort(frame, tl.fin + 2, fps, 200, 16);
	const carte = ressort(frame, tl.fin + 6, fps, 150, 13);
	const trait = interpolate(frame, [tl.fin + 16, tl.fin + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});
	const souffle = 1 + 0.012 * Math.sin(((frame - tl.fin) / fps) * Math.PI * 1.6) * Math.min(1, (frame - tl.fin - 30) / 15);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: 48,
					top: 90,
					background: '#fff',
					borderRadius: 16,
					padding: '16px 22px',
					boxShadow: '0 10px 30px rgba(15,23,42,.18)',
					opacity: Math.min(1, logo * 1.5),
					transform: `translateX(${(1 - logo) * -60}px)`,
				}}
			>
				<Img src={staticFile('marque/logo-sombre.png')} style={{height: 44, display: 'block'}} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1390, display: 'flex', justifyContent: 'center'}}>
				<div
					style={{
						background: '#fff',
						borderRadius: 24,
						padding: '30px 46px',
						font: `700 64px/1.15 ${POPPINS}`,
						color: C.ardoise,
						whiteSpace: 'nowrap',
						boxShadow: '0 22px 50px rgba(15,23,42,.28)',
						opacity: Math.min(1, carte * 1.6),
						transform: `translateY(${(1 - carte) * 90}px) scale(${(0.9 + 0.1 * carte) * (frame > tl.fin + 30 ? souffle : 1)})`,
					}}
				>
					{avant}{' '}
					<span style={{position: 'relative', color: C.orange}}>
						{mot}
						<span style={{position: 'absolute', left: 0, bottom: -2, height: 6, width: `${trait * 100}%`, background: C.orange, borderRadius: 3}} />
					</span>
					{apres}
				</div>
			</div>
		</>
	);
};

/** Le mot-clé écrit tôt (avant 10 s), petit, en haut à droite du haut blanc, au-dessus des titres. */
export const MotCle: React.FC<{quand: number; jusqua: number; mot: string; avant: string}> = ({quand, jusqua, mot, avant}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < quand || frame >= jusqua) {
		return null;
	}
	const s = ressort(frame, quand, fps, 220, 13);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					right: 72,
					top: 26,
					background: C.ardoise,
					color: '#fff',
					borderRadius: 999,
					padding: '9px 22px',
					font: `600 28px/1.2 ${POPPINS}`,
					opacity: Math.min(1, s * 1.6),
					transform: `translateY(${(1 - s) * -24}px) scale(${0.9 + 0.1 * s})`,
					boxShadow: '0 8px 20px rgba(15,23,42,.18)',
				}}
			>
				{avant} <span style={{color: C.orange, fontWeight: 700}}>{mot}</span>
			</div>
			<Sequence from={quand} durationInFrames={15} layout="none">
				<Audio src={staticFile('sons/clic.wav')} volume={gainDb(DB.clic)} />
			</Sequence>
		</>
	);
};
