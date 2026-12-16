// Pictogrammes dessinés d'après les phrases de Martin (guide : jamais une icône passe-partout). viewBox 100 x 100.
import {cercle, rectArrondi, type DefPicto} from './Picto.tsx';

const buste = (cx: number, cy: number, r: number, largeur: number, bas: number) =>
	`M ${cx - largeur} ${bas} C ${cx - largeur} ${cy + r + 14} ${cx - largeur / 2} ${cy + r + 6} ${cx} ${cy + r + 6} C ${cx + largeur / 2} ${cy + r + 6} ${cx + largeur} ${cy + r + 14} ${cx + largeur} ${bas}`;

/** « la peur de déshumaniser » : deux personnes, le lien entre elles (le cœur se brise dans la scène). */
export const PERSONNES: DefPicto = {
	traits: [cercle(18, 40, 10), buste(18, 40, 10, 15, 88), cercle(82, 40, 10), buste(82, 40, 10, 15, 88)],
};
export const COEUR = 'M 50 56 C 37 47 33 39 37 32 C 41 26 47 27 50 33 C 53 27 59 26 63 32 C 67 39 63 47 50 56 Z';

/** « la peur de ne pas contrôler » : un volant (il vacille dans la scène). */
export const VOLANT: DefPicto = {
	traits: [cercle(50, 50, 34), cercle(50, 50, 9), 'M 16 50 L 41 50', 'M 59 50 L 84 50', 'M 50 59 L 50 84'],
};

/** « la peur de perdre des clients » : une personne qui s'en va, la flèche de sortie. */
export const CLIENT_QUI_PART: DefPicto = {
	traits: [cercle(40, 30, 11), buste(40, 30, 11, 19, 82)],
	accents: ['M 66 52 L 92 52', 'M 82 42 L 92 52 L 82 62'],
};

/** « une assistance pour sa mère » : un adulte et sa mère âgée, avec sa canne. */
export const MERE: DefPicto = {
	traits: [
		cercle(30, 30, 10),
		buste(30, 30, 10, 17, 84),
		cercle(68, 38, 9),
		'M 54 86 C 54 66 58 56 68 52 C 78 55 82 66 82 86',
		'M 90 62 L 90 88',
		'M 90 62 C 90 56 84 56 84 60',
	],
};

/** « pour ce soir » : la lune. */
export const LUNE: DefPicto = {traits: [], pleins: ['M 60 14 A 36 36 0 1 0 88 66 A 28 28 0 1 1 60 14 Z']};

/** « Il va vous appeler » : le téléphone ; les ondes sonnent dans la scène. */
export const TELEPHONE: DefPicto = {
	traits: [rectArrondi(30, 10, 40, 80, 8), 'M 44 19 L 56 19', cercle(50, 80, 3)],
};
export const ONDES = ['M 80 36 A 18 18 0 0 1 80 64', 'M 88 28 A 28 28 0 0 1 88 72', 'M 20 36 A 18 18 0 0 0 20 64', 'M 12 28 A 28 28 0 0 0 12 72'];

/** « certaines agences qui ferment » : l'agence (toit, murs, porte). */
export const AGENCE: DefPicto = {
	traits: ['M 12 46 L 50 16 L 88 46', 'M 22 40 L 22 86 L 78 86 L 78 40', 'M 42 86 L 42 64 L 58 64 L 58 86'],
};

/** « on sort du boulot » : la mallette. */
export const MALLETTE: DefPicto = {
	traits: [rectArrondi(12, 34, 76, 48, 7), 'M 38 34 L 38 26 C 38 23 40 21 43 21 L 57 21 C 60 21 62 23 62 26 L 62 34', 'M 12 56 L 88 56'],
	accents: ['M 46 56 L 54 56'],
};
