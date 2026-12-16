// Les vidéos connues du rendu en cours. Le studio les enregistre toutes (src/index.ts) ; un rendu ou une image fixe
// n'enregistre que la sienne (src/entrees/<id>.ts) : une scène en chantier ne bloque pas les autres.
import type {Video} from './types.ts';

const videos = new Map<string, Video>();

export const enregistrer = (liste: Video[]) => {
	for (const v of liste) {
		videos.set(v.id, v);
	}
};

export const videoDe = (id: string): Video | undefined => videos.get(id);
