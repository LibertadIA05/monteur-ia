import assert from 'node:assert/strict';
import {test} from 'node:test';
import {icons} from 'lucide';
import {enChemin, lucide, nomPascal, type Noeud} from './lucide.ts';

test('noms : kebab-case vers le nom exporté par lucide', () => {
	assert.equal(nomPascal('phone-call'), 'PhoneCall');
	assert.equal(nomPascal('clock-3'), 'Clock3');
	assert.equal(nomPascal('house'), 'House');
});

test('formes de base converties en chemins', () => {
	assert.equal(enChemin(['circle', {cx: '12', cy: '12', r: '10'}]), 'M 2 12 a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0');
	assert.equal(enChemin(['line', {x1: '1', y1: '2', x2: '3', y2: '4'}]), 'M 1 2 L 3 4');
	assert.equal(enChemin(['polyline', {points: '1 2 3 4 5 6'}]), 'M 1 2 L 3 4 L 5 6');
	assert.equal(enChemin(['polygon', {points: '1,2 3,4 5,6'}]), 'M 1 2 L 3 4 L 5 6 Z');
	assert.equal(enChemin(['rect', {x: '2', y: '3', width: '4', height: '5'}]), 'M 2 3 H 6 V 8 H 2 Z');
	assert.match(enChemin(['rect', {x: '2', y: '4', width: '20', height: '16', rx: '2'}]), /^M 4 4 H 20 A 2 2 0 0 1 22 6 /);
});

test('un pictogramme Lucide prêt pour Picto, avec ses accents orange', () => {
	const tel = lucide('phone');
	assert.equal(tel.vb, 24);
	assert.equal(tel.traits.length, 1);
	const horloge = lucide('clock', {orange: [1]});
	assert.equal(horloge.traits.length, 1);
	assert.deepEqual(horloge.accents, ['M12 6v6l4 2']);
});

test('un nom inconnu arrête le rendu avec la marche à suivre', () => {
	assert.throws(() => lucide('telephone-de-mamie'), /pictos\.mjs/);
});

test('toutes les icônes Lucide se convertissent', () => {
	const toutes = Object.values(icons as unknown as Record<string, Noeud[]>);
	assert.ok(toutes.length > 1500);
	for (const noeuds of toutes) {
		for (const n of noeuds) {
			assert.match(enChemin(n), /^[Mm]/);
		}
	}
});
