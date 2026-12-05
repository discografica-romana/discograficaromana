import type { Photo } from './catalog';

type MusicStudio = {
  id: string;
  title: string;
  text: string;
  photo?: Photo;
  href?: string;
};

const studioCatalog = [
  { id: 'quiet-chaos', title: 'Quiet Chaos', text: 'Mix e mastering.' },
  { id: 'enisslab', title: 'Enisslab', text: 'Mix e mastering. Lavoro con sintetizzatori.' },
  { id: 'bimbo-records', title: 'Bimbo Records', text: 'Mix e mastering. In studio: banco analogico.' }
] as const satisfies readonly MusicStudio[];

export type MusicStudioId = (typeof studioCatalog)[number]['id'];
export const musicStudios: readonly (MusicStudio & { id: MusicStudioId })[] = studioCatalog;

export const residencySpaces: readonly { id: string; title: string; text: string; photo?: Photo }[] = [
  { id: 'studio-1', title: 'Studio 1', text: 'Residenza autonoma, senza booth, con backline a scelta.' },
  { id: 'studio-2', title: 'Studio 2', text: 'Residenza autonoma, con booth e backline a scelta.' },
  { id: 'studio-3', title: 'Studio 3', text: 'Regia SSL, registrazione e lavorazioni con risorse analogiche; il catalogo comprende pianoforte, Hammond, synth e outboard.' }
];
