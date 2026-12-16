// Les vidéos montées avec Remotion, pour le studio (npm run studio). Chaque fichier de scène exporte `video` ;
// son id = le dossier de sa plaque dans public/. Série interview au studio du 08/12/2026 : Monteur IA/Studio-2026-12-08/.
import type {Video} from '../moteur/types.ts';
import {video as agenceMeilleure} from './agence-meilleure.tsx';
import {video as appels18h} from './appels-18h.tsx';
import {video as assistanteSociale} from './assistante-sociale.tsx';
import {video as cinqSolutions} from './cinq-solutions.tsx';
import {video as ideesRecues} from './idees-recues.tsx';
import {video as leconAgir} from './lecon-agir.tsx';
import {video as objectifs} from './objectifs.tsx';
import {video as proches} from './proches.tsx';
import {video as quiEsTu} from './qui-es-tu.tsx';
import {video as recrutementPlateformes} from './recrutement-plateformes.tsx';
import {video as revolutionner} from './revolutionner.tsx';
import {video as sprintHas} from './sprint-has.tsx';
import {video as toujoursOui} from './toujours-oui.tsx';

const liste: Video[] = [
	appels18h,
	assistanteSociale,
	quiEsTu,
	agenceMeilleure,
	toujoursOui,
	sprintHas,
	leconAgir,
	proches,
	cinqSolutions,
	objectifs,
	ideesRecues,
	recrutementPlateformes,
	revolutionner,
];

export const VIDEOS: Record<string, Video> = Object.fromEntries(liste.map((v) => [v.id, v]));
