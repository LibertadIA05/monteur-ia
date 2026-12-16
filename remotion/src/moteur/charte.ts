// Charte du guide de montage de Martin (28/11/2026) : fond blanc net, orange seul accent, Poppins pour les titres, Inter pour le reste.
export const C = {
	fond: '#F8FAFC',
	carte: '#FFFFFF',
	ardoise: '#1E293B',
	orange: '#F6742B',
	gris: '#64748B',
	grisClair: '#94A3B8',
	ligne: '#E2E8F0',
	ombre: '0 18px 40px rgba(15,23,42,0.08), 0 3px 8px rgba(15,23,42,0.06)',
};
export const MARGE = 72;
export const LIMITE_HAUT = 920; // le contenu du haut s'arrête ici (zones 960)
export const POPPINS = 'Poppins, sans-serif';
export const INTER = 'Inter, sans-serif';
// Niveaux des bruitages, comme le moteur (monter.piste_bruitages), sous une voix calée à -14 LUFS
export const DB = {impact: -8, balayage: -26, clic: -28};
export const gainDb = (db: number) => Math.pow(10, db / 20);
