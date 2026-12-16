import React from 'react';
import {Composition, staticFile} from 'remotion';
import './moteur/polices.ts';
import {enregistrer} from './moteur/registre.ts';
import {Reel} from './moteur/Reel.tsx';
import type {Timeline, Video} from './moteur/types.ts';

/** La racine Remotion pour une liste de vidéos : une composition par vidéo, sa durée lue dans public/<id>/timeline.json. */
export const racine = (videos: Video[]): React.FC => {
	enregistrer(videos);
	const Racine: React.FC = () => (
		<>
			{videos.map((v) => (
				<Composition
					key={v.id}
					id={v.id}
					component={Reel}
					width={1080}
					height={1920}
					fps={30}
					durationInFrames={300}
					defaultProps={{id: v.id}}
					calculateMetadata={async ({props}) => {
						const tl: Timeline = await fetch(staticFile(`${props.id}/timeline.json`)).then((r) => r.json());
						return {durationInFrames: tl.images, props: {...props, timeline: tl}};
					}}
				/>
			))}
		</>
	);
	return Racine;
};
