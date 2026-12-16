// Écrit par plaque_remotion.py : le rendu de la seule vidéo idees-recues.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/idees-recues.tsx';

registerRoot(racine([video]));
