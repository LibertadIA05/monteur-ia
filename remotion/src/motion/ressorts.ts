import {Easing, interpolate, spring} from 'remotion';

// Les trois mouvements de base. Tout est calculé depuis l'image absolue : une scène qui réapparaît après un plein écran
// reprend exactement où elle en est.

/** Entrée vive avec un léger dépassement (cartes, pastilles). 0 avant debut, ~1 après ~0,5 s. */
export const ressort = (frame: number, debut: number, fps: number, raideur = 170, amorti = 14) =>
	spring({frame: frame - debut, fps, config: {damping: amorti, stiffness: raideur, mass: 0.8}});

/** Entrée douce, sans dépassement (titres, textes). */
export const doux = (frame: number, debut: number, fps: number, duree = 16) =>
	spring({frame: frame - debut, fps, config: {damping: 200}, durationInFrames: duree});

/** Progression 0 -> 1 entre deux images, accélérée puis freinée. */
export const avance = (frame: number, a: number, b: number, easing = Easing.bezier(0.65, 0, 0.35, 1)) =>
	interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
