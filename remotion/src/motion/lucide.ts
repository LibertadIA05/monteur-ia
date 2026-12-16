// Pictogrammes Lucide (lucide.dev, licence ISC, `LICENCE-lucide.txt`) : 2 200 icônes au trait, dessinées par des pros, viewBox 24.
// Demande de Martin (16/12/2026) : « des pictogrammes mieux faits ». Le pictogramme se choisit d'après SA phrase (jamais passe-partout) ;
// chercher un nom : node scripts/pictos.mjs <mot anglais>… ; voir les icônes : https://lucide.dev/icons/<nom>.
import {icons} from 'lucide';
import type {DefPicto} from './Picto.tsx';

type Attributs = Record<string, string | number | undefined>;
export type Noeud = [string, Attributs];

const nb = (a: Attributs, k: string, d = 0) => (a[k] === undefined ? d : Number(a[k]));

const points = (p: string) => {
	const v = p.trim().split(/[\s,]+/).map(Number);
	const paires: string[] = [];
	for (let i = 0; i + 1 < v.length; i += 2) {
		paires.push(`${v[i]} ${v[i + 1]}`);
	}
	return `M ${paires.join(' L ')}`;
};

/** Un élément SVG de Lucide en chemin (path, circle, ellipse, rect, line, polyline, polygon), pour le tracé animé de Picto. */
export const enChemin = ([tag, a]: Noeud): string => {
	switch (tag) {
		case 'path':
			return String(a.d);
		case 'circle': {
			const [cx, cy, r] = [nb(a, 'cx'), nb(a, 'cy'), nb(a, 'r')];
			return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
		}
		case 'ellipse': {
			const [cx, cy, rx, ry] = [nb(a, 'cx'), nb(a, 'cy'), nb(a, 'rx'), nb(a, 'ry')];
			return `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
		}
		case 'line':
			return `M ${nb(a, 'x1')} ${nb(a, 'y1')} L ${nb(a, 'x2')} ${nb(a, 'y2')}`;
		case 'polyline':
			return points(String(a.points));
		case 'polygon':
			return `${points(String(a.points))} Z`;
		case 'rect': {
			const [x, y, w, h] = [nb(a, 'x'), nb(a, 'y'), nb(a, 'width'), nb(a, 'height')];
			const rx = Math.min(nb(a, 'rx', nb(a, 'ry')), w / 2);
			const ry = Math.min(nb(a, 'ry', rx), h / 2);
			if (rx <= 0 || ry <= 0) {
				return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
			}
			return (
				`M ${x + rx} ${y} H ${x + w - rx} A ${rx} ${ry} 0 0 1 ${x + w} ${y + ry} V ${y + h - ry} ` +
				`A ${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h} H ${x + rx} A ${rx} ${ry} 0 0 1 ${x} ${y + h - ry} V ${y + ry} A ${rx} ${ry} 0 0 1 ${x + rx} ${y} Z`
			);
		}
		default:
			throw new Error(`élément Lucide inconnu : ${tag}`);
	}
};

/** 'phone-call' -> 'PhoneCall', 'clock-3' -> 'Clock3' : le nom sous lequel le paquet lucide exporte l'icône. */
export const nomPascal = (nom: string) =>
	nom
		.split('-')
		.map((p) => p.charAt(0).toUpperCase() + p.slice(1))
		.join('');

/**
 * Le pictogramme Lucide `nom` (son nom sur lucide.dev, en kebab-case : 'phone-call', 'calendar-days', 'house'), prêt pour <Picto>.
 * `orange` : les indices (0, 1…) des éléments de l'icône qui deviennent des accents orange, tracés après le reste.
 * Le trait est celui de Lucide (2 sur 24) ; `<Picto epaisseur>` le change, en unités de 100.
 */
export const lucide = (nom: string, {orange = []}: {orange?: number[]} = {}): DefPicto => {
	const noeuds = (icons as unknown as Record<string, Noeud[] | undefined>)[nomPascal(nom)];
	if (!noeuds) {
		throw new Error(`pictogramme Lucide inconnu : « ${nom} » (chercher : node scripts/pictos.mjs <mot>)`);
	}
	const chemins = noeuds.map(enChemin);
	return {
		vb: 24,
		trait: 2,
		traits: chemins.filter((_, i) => !orange.includes(i)),
		accents: chemins.filter((_, i) => orange.includes(i)),
	};
};
