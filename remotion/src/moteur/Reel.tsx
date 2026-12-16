import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C} from './charte.ts';
import {FournisseurTimeline, useTl} from './contexte.tsx';
import {Balayage, Barre, MotCle, PlanDeFin, SonChapitre} from './Habillage.tsx';
import {SousTitres} from './SousTitres.tsx';
import {videoDe} from './registre.ts';
import type {Timeline, Video} from './types.ts';

export type ProprietesReel = {id: string; timeline?: Timeline};

/**
 * Une vidéo verticale : la plaque du moteur (visage posé, coupes, son), puis par-dessus le haut blanc et sa scène
 * (coupé net pendant les moments plein écran), les sous-titres, la barre, les changements de chapitre et le plan de fin.
 */
export const Reel: React.FC<ProprietesReel> = ({id, timeline}) => {
	const video = videoDe(id);
	if (!timeline || !video) {
		return <AbsoluteFill style={{background: '#000'}} />;
	}
	return (
		<FournisseurTimeline tl={timeline}>
			<Contenu id={id} video={video} />
		</FournisseurTimeline>
	);
};

const Contenu: React.FC<{id: string; video: Video}> = ({id, video}) => {
	const frame = useCurrentFrame();
	const {tl, at, enPlein} = useTl();
	// Début de chaque chapitre ; un début qui tombe dans un moment plein écran passe à sa sortie (comme le moteur).
	const debuts = useMemo(() => {
		const d = video.chapitres.map((c, i) => {
			if (i === 0) {
				return 0;
			}
			if (!c.debut) {
				throw new Error(`chapitre ${i + 1} : « debut » manquant`);
			}
			let f = at(c.debut);
			for (const [a, b] of tl.pleins) {
				// dans un moment plein, ou juste après (moins de 4 images) : le chapitre part à la sortie du plein
				if (f >= a && f < b + 4) {
					f = b;
				}
			}
			return f;
		});
		d.forEach((f, i) => {
			if (i > 0 && f <= d[i - 1]) {
				throw new Error(`chapitre ${i + 1} : commence avant le précédent`);
			}
		});
		return d;
	}, [video, at, tl.pleins]);
	const i = debuts.reduce((acc, f, k) => (frame >= f ? k : acc), 0);
	const fin = i + 1 < debuts.length ? debuts[i + 1] : tl.fin;
	const Scene = video.chapitres[i].Scene;
	const hautVisible = !enPlein(frame);
	return (
		<AbsoluteFill style={{background: '#0A0A0A'}}>
			<OffthreadVideo src={staticFile(`${id}/plaque.mp4`)} muted style={{width: 1080, height: 1920}} />
			<Audio src={staticFile(`${id}/son.wav`)} />
			{hautVisible ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: tl.haut, background: C.fond, overflow: 'hidden'}}>
					<Scene debut={debuts[i]} fin={fin} />
					{video.motCle ? (
						<MotCle
							quand={Math.round(video.motCle.de * tl.fps)}
							jusqua={tl.pleins.length ? tl.pleins[0][0] : tl.fin}
							avant={video.action.avant}
							mot={video.action.mot}
						/>
					) : null}
				</div>
			) : null}
			{debuts.slice(1).map((f, k) =>
				// le balayage ne se voit que si le haut était visible juste avant (pas à la sortie d'un plein écran)
				enPlein(f - 1) ? null : <Balayage key={k} quand={f} />,
			)}
			{debuts.slice(1).map((f, k) => (video.chapitres[k + 1].impact === false ? null : <SonChapitre key={`s${k}`} quand={f} balayage={!enPlein(f - 1)} />))}
			<SonChapitre quand={tl.fin} balayage={false} />
			<Barre />
			<SousTitres />
			<PlanDeFin {...video.action} />
		</AbsoluteFill>
	);
};
