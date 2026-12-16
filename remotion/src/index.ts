// Le studio (npm run studio) : toutes les vidéos. Les rendus passent par src/entrees/<id>.ts (plaque_remotion.py).
import {registerRoot} from 'remotion';
import {racine} from './Racine.tsx';
import {VIDEOS} from './videos/index.ts';

registerRoot(racine(Object.values(VIDEOS)));
