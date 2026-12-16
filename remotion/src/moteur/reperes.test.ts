// Repères de phrases : mêmes règles que storyboard.analyser_repere / trouver du moteur (Python).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyser, norm, trouver, tempsDe, finDe, type Mot} from './reperes.ts';

const m = (mot: string, t: number, fin: number): Mot => ({mot, norm: norm(mot), cle: false, t, fin, plein: false});
const MOTS: Mot[] = [
	m('La', 0, 0.2), m('peur', 0.2, 0.5), m('de', 0.5, 0.6), m('déshumaniser,', 0.6, 1.2),
	m('la', 1.2, 1.3), m('peur', 1.3, 1.5), m('de', 1.5, 1.6), m('perdre', 1.6, 1.9), m("l'IA.", 1.9, 2.3),
	m('17h30,', 2.4, 3.0),
];

test('norm : casse, accents et ponctuation ignorés, comme le moteur', () => {
	assert.equal(norm('Déshumaniser,'), 'deshumaniser');
	assert.equal(norm("l'IA."), 'lia');
	assert.equal(norm('17h30,'), '17h30');
	assert.equal(norm('là ?'), 'la');
	assert.equal(norm('Ça'), 'ca');
});

test('analyser : phrase#rang@décalage', () => {
	assert.deepEqual(analyser('phrase#1@+0.3'), {phrase: 'phrase', rang: 1, decal: 0.3});
	assert.deepEqual(analyser('  la peur  '), {phrase: 'la peur', rang: 0, decal: 0});
	assert.deepEqual(analyser('la peur@-0.25'), {phrase: 'la peur', rang: 0, decal: -0.25});
	assert.deepEqual(analyser('de#2'), {phrase: 'de', rang: 2, decal: 0});
});

test('trouver : n-ième occurrence, null si absente', () => {
	assert.equal(trouver('la peur', MOTS), 0);
	assert.equal(trouver('La PEUR', MOTS, 1), 4);
	assert.equal(trouver('la peur', MOTS, 2), null);
	assert.equal(trouver('peur de perdre', MOTS), 5);
	assert.equal(trouver('', MOTS), null);
});

test('tempsDe et finDe : début du 1er mot, fin du dernier, plus le décalage', () => {
	assert.equal(tempsDe('la peur#1', MOTS), 1.2);
	assert.equal(tempsDe('déshumaniser@+0.1', MOTS), 0.7);
	assert.equal(finDe('perdre lia', MOTS), 2.3);
	assert.equal(tempsDe('17h30', MOTS), 2.4);
});

test('une phrase introuvable lève une erreur qui la nomme', () => {
	assert.throws(() => tempsDe('la peur de gagner', MOTS), /la peur de gagner/);
});
