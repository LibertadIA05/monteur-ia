// Repères de phrases : une phrase dite -> son temps dans la vidéo montée.
// Mêmes règles que le moteur (storyboard.analyser_repere / trouver, sous_titres.norm) :
// "phrase", "phrase#1" (2e fois qu'elle est dite), "phrase@+0.3" (décalée de 0,3 s) ; casse, accents et ponctuation ignorés.

export type Mot = {mot: string; norm: string; cle: boolean; t: number; fin: number; plein: boolean};

export const norm = (s: string): string =>
	s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, '');

export const analyser = (ref: string): {phrase: string; rang: number; decal: number} => {
	const m = ref.trim().match(/^(.*?)(?:#(\d+))?(?:@([+-]?\d+(?:\.\d+)?))?$/s);
	if (!m) {
		return {phrase: ref.trim(), rang: 0, decal: 0};
	}
	return {phrase: m[1].trim(), rang: Number(m[2] ?? 0), decal: Number(m[3] ?? 0)};
};

/** Index du premier mot de la rang-ième occurrence de la phrase, ou null. */
export const trouver = (phrase: string, mots: Mot[], rang = 0): number | null => {
	const q = phrase.split(/\s+/).filter(Boolean).map(norm);
	if (q.length === 0) {
		return null;
	}
	let n = 0;
	for (let i = 0; i + q.length <= mots.length; i++) {
		if (q.every((w, k) => mots[i + k].norm === w)) {
			if (n === rang) {
				return i;
			}
			n++;
		}
	}
	return null;
};

const localiser = (ref: string, mots: Mot[]) => {
	const {phrase, rang, decal} = analyser(ref);
	const i = trouver(phrase, mots, rang);
	if (i === null) {
		throw new Error(`Repère introuvable dans les sous-titres : « ${ref} »`);
	}
	return {i, k: i + phrase.split(/\s+/).filter(Boolean).length - 1, decal};
};

/** Temps (s) où commence la phrase, plus le décalage. */
export const tempsDe = (ref: string, mots: Mot[]): number => {
	const {i, decal} = localiser(ref, mots);
	return Math.round((mots[i].t + decal) * 1e6) / 1e6;
};

/** Temps (s) où finit le dernier mot de la phrase, plus le décalage. */
export const finDe = (ref: string, mots: Mot[]): number => {
	const {k, decal} = localiser(ref, mots);
	return Math.round((mots[k].fin + decal) * 1e6) / 1e6;
};
