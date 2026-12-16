import type React from 'react';
import type {Mot} from './reperes.ts';

export type Morceau = {debut: number; fin: number; n: number; mode: 'partage' | 'carte' | 'plein' | 'fin'; vitesse: number};
export type Groupe = {debut: number; fin: number; plein: boolean; mots: number[]};
export type Timeline = {
	version: 1;
	nom: string;
	fps: number;
	largeur: number;
	hauteur: number;
	images: number;
	duree: number;
	haut: number;
	cadre: null | {x: number; y: number; w: number; h: number; r: number};
	fin: number;
	pleins: [number, number][];
	morceaux: Morceau[];
	mots: Mot[];
	groupes: Groupe[];
};

/** Une scène reçoit les images de début et de fin de son chapitre (images absolues de la vidéo). */
export type Scene = React.FC<{debut: number; fin: number}>;
export type Chapitre = {debut?: string; Scene: Scene; impact?: boolean};
export type Video = {
	id: string;
	chapitres: Chapitre[];
	action: {avant: string; mot: string; apres: string};
	/** Le mot-clé écrit en haut à droite avant 10 s (METHODE-REELS §5), de « de » (s) jusqu'au premier moment plein écran. */
	motCle?: {de: number};
};
