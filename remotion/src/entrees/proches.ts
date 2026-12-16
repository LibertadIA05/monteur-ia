// Écrit par plaque_remotion.py : le rendu de la seule vidéo proches.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/proches.tsx';

registerRoot(racine([video]));
