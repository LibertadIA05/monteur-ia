import React from 'react';
import {C} from '../moteur/charte.ts';

/**
 * Horloge à aiguilles, sans chiffres (aucun chiffre qui ne soit dit). heures : nombre continu (19,5 = 19 h 30) ;
 * l'appelant l'anime. trainee : écart (en heures) d'une traînée orange derrière la petite aiguille.
 */
export const Horloge: React.FC<{heures: number; taille: number; trainee?: number; visible?: number}> = ({heures, taille, trainee = 0, visible = 1}) => {
	const aH = ((heures % 12) / 12) * 360;
	const aM = ((heures % 1) * 360 + 360) % 360;
	const pt = (angle: number, r: number) => {
		const a = ((angle - 90) * Math.PI) / 180;
		return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
	};
	const arc = () => {
		if (trainee <= 0.01) {
			return null;
		}
		const a0 = aH - (Math.min(trainee, 11.9) / 12) * 360;
		const [x0, y0] = pt(a0, 30);
		const [x1, y1] = pt(aH, 30);
		const grand = aH - a0 > 180 ? 1 : 0;
		return <path d={`M 50 50 L ${x0} ${y0} A 30 30 0 ${grand} 1 ${x1} ${y1} Z`} fill={C.orange} opacity={0.16} />;
	};
	const [hx, hy] = pt(aH, 24);
	const [mx, my] = pt(aM, 34);
	return (
		<svg viewBox="0 0 100 100" width={taille} height={taille} style={{opacity: visible, overflow: 'visible'}}>
			<circle cx={50} cy={50} r={44} fill="#fff" stroke={C.ardoise} strokeWidth={3.5} />
			{Array.from({length: 12}, (_, i) => {
				const [x0, y0] = pt(i * 30, i % 3 === 0 ? 35 : 38);
				const [x1, y1] = pt(i * 30, 41);
				return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.grisClair} strokeWidth={i % 3 === 0 ? 3 : 2} strokeLinecap="round" />;
			})}
			{arc()}
			<line x1={50} y1={50} x2={mx} y2={my} stroke={C.ardoise} strokeWidth={3} strokeLinecap="round" />
			<line x1={50} y1={50} x2={hx} y2={hy} stroke={C.orange} strokeWidth={5} strokeLinecap="round" />
			<circle cx={50} cy={50} r={4} fill={C.ardoise} />
		</svg>
	);
};
