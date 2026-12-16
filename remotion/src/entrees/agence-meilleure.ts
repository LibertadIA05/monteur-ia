// Écrit par plaque_remotion.py : le rendu de la seule vidéo agence-meilleure.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/agence-meilleure.tsx';

registerRoot(racine([video]));
