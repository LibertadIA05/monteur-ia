// Images fixes d'une composition, en un seul empaquetage :
// node scripts/apercu.mjs <entrée src/entrees/<id>.ts> <id> <image,image,...> <dossier> [échelle 0.5]
// Appelé par moteur/plaque_remotion.py --images.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [entree, id, liste, dossier, echelle = '0.5'] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve(entree)});
const composition = await selectComposition({serveUrl, id});
for (const f of liste.split(',').map(Number)) {
	const sortie = path.join(dossier, `${String(f).padStart(5, '0')}.png`);
	await renderStill({composition, serveUrl, output: sortie, frame: Math.min(f, composition.durationInFrames - 1), scale: Number(echelle)});
	console.log('image', f);
}
