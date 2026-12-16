// Écrit par plaque_remotion.py : le rendu de la seule vidéo appels-18h.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/appels-18h.tsx';

registerRoot(racine([video]));
