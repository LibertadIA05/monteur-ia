// Écrit par plaque_remotion.py : le rendu de la seule vidéo lecon-agir.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/lecon-agir.tsx';

registerRoot(racine([video]));
