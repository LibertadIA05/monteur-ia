// Écrit par plaque_remotion.py : le rendu de la seule vidéo cinq-solutions.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/cinq-solutions.tsx';

registerRoot(racine([video]));
