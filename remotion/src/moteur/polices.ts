import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Polices locales (licences OFL dans public/fonts/), chargées avant le rendu de la première image.
export const polices = Promise.all([
	loadFont({family: 'Poppins', url: staticFile('fonts/Poppins-Bold.ttf'), weight: '700'}),
	loadFont({family: 'Poppins', url: staticFile('fonts/Poppins-SemiBold.ttf'), weight: '600'}),
	loadFont({family: 'Inter', url: staticFile('fonts/Inter-Variable.ttf'), weight: '100 900'}),
]);
