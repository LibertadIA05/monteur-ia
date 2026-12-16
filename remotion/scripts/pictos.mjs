// Pictogrammes Lucide (motion/lucide.ts), depuis remotion/ :
//   node scripts/pictos.mjs <mot anglais> [<mot>…]   les noms qui contiennent un des mots (« phone » : phone, phone-call…)
//   node scripts/pictos.mjs --detail <nom> [<nom>…]  les éléments de l'icône, numérotés : les indices de lucide('<nom>', {orange: […]})
// Voir une icône : https://lucide.dev/icons/<nom>. Sans argument : le nombre d'icônes.
import {readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {icons} = require('lucide');
const dossier = path.join(path.dirname(require.resolve('lucide/package.json')), 'dist', 'esm', 'icons');
const noms = readdirSync(dossier)
	.filter((f) => f.endsWith('.mjs'))
	.map((f) => f.slice(0, -4))
	.sort();
const pascal = (nom) =>
	nom
		.split('-')
		.map((p) => p.charAt(0).toUpperCase() + p.slice(1))
		.join('');
const args = process.argv.slice(2);
if (args.length === 0) {
	console.log(`${noms.length} pictogrammes Lucide ; node scripts/pictos.mjs <mot anglais>… ou --detail <nom>…`);
} else if (args[0] === '--detail') {
	for (const nom of args.slice(1)) {
		const noeuds = icons[pascal(nom)];
		if (!noeuds) {
			console.log(`${nom} : inconnu`);
			continue;
		}
		console.log(`${nom} (viewBox 24) :`);
		noeuds.forEach(([tag, a], i) => {
			const attrs = Object.entries(a)
				.map(([k, v]) => `${k}=${v}`)
				.join(' ');
			console.log(`  ${i} ${tag} ${attrs}`);
		});
	}
} else {
	for (const mot of args.map((m) => m.toLowerCase())) {
		const trouves = noms.filter((n) => n.includes(mot));
		console.log(`${mot} : ${trouves.length ? trouves.join(', ') : 'aucun'}`);
	}
}
