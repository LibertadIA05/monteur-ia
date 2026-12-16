// Écrit par plaque_remotion.py : le rendu de la seule vidéo sprint-has.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/sprint-has.tsx';

registerRoot(racine([video]));
