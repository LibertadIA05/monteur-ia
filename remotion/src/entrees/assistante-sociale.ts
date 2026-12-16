// Écrit par plaque_remotion.py : le rendu de la seule vidéo assistante-sociale.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/assistante-sociale.tsx';

registerRoot(racine([video]));
