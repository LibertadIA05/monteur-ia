// Écrit par plaque_remotion.py : le rendu de la seule vidéo recrutement-plateformes.
import {registerRoot} from 'remotion';
import {racine} from '../Racine.tsx';
import {video} from '../videos/recrutement-plateformes.tsx';

registerRoot(racine([video]));
