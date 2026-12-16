// Écrit par plaque_remotion.py : le rendu de la seule vidéo toujours-oui.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/toujours-oui.tsx';

registerRoot(racine([video]));
