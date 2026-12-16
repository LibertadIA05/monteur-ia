import React, {createContext, useContext, useMemo} from 'react';
import {tempsDe, finDe} from './reperes.ts';
import type {Timeline} from './types.ts';

type Ctx = {tl: Timeline; at: (ref: string) => number; finAt: (ref: string) => number; enPlein: (f: number) => boolean};
const Contexte = createContext<Ctx | null>(null);

export const FournisseurTimeline: React.FC<{tl: Timeline; children: React.ReactNode}> = ({tl, children}) => {
	const valeur = useMemo<Ctx>(
		() => ({
			tl,
			at: (ref) => Math.round(tempsDe(ref, tl.mots) * tl.fps),
			finAt: (ref) => Math.round(finDe(ref, tl.mots) * tl.fps),
			enPlein: (f) => f >= tl.fin || tl.pleins.some(([a, b]) => f >= a && f < b),
		}),
		[tl],
	);
	return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
};

export const useTl = (): Ctx => {
	const c = useContext(Contexte);
	if (!c) {
		throw new Error('useTl hors de FournisseurTimeline');
	}
	return c;
};
