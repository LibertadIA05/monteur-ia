// Écrit par plaque_remotion.py : le rendu de la seule vidéo qui-es-tu.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/qui-es-tu.tsx';

registerRoot(racine([video]));
