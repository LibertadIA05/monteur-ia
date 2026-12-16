// Écrit par plaque_remotion.py : le rendu de la seule vidéo objectifs.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/objectifs.tsx';

registerRoot(racine([video]));
