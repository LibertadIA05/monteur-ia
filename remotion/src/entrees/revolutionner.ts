// Écrit par plaque_remotion.py : le rendu de la seule vidéo revolutionner.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/revolutionner.tsx';

registerRoot(racine([video]));
