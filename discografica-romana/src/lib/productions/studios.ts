import type { Photo } from './catalog';

type MusicStudio = {
  id: string;
  title: string;
  text: string;
  overview: string;
  photo?: Photo;
  href?: string;
  logo?: string;
};

export const enisslab = {
  id: 'enisslab', title: 'Enisslab', text: 'Mix e mastering. Lavoro con sintetizzatori.',
  overview: 'Produzione, post-produzione, mix e mastering.'
} as const satisfies MusicStudio;

export const [quietChaos, bimboRecords] = [
  { id: 'quiet-chaos', title: 'Quiet Chaos', text: 'Mix e mastering.', overview: 'Arrangiamento, sound design e sperimentazione musicale.' },
  { id: 'bimbo-records', title: 'Bimbo Records', text: 'Mix e mastering. In studio: banco analogico.', overview: 'Studio con banco analogico, pianoforte, Hammond, conversione su nastro e Dolby Atmos.' }
] as const satisfies readonly MusicStudio[];

export type MusicStudioId = (typeof quietChaos | typeof enisslab | typeof bimboRecords)['id'];
export const musicStudios: readonly (MusicStudio & { id: MusicStudioId })[] = [quietChaos, enisslab, bimboRecords];
export const homeStudios = [enisslab, bimboRecords, quietChaos];

export const residencySpaces: readonly { id: string; title: string; text: string; photo?: Photo }[] = [
  { id: 'studio-1', title: 'Studio 1', text: 'Residenza autonoma, senza booth, con backline a scelta.' },
  { id: 'studio-2', title: 'Studio 2', text: 'Residenza autonoma, con booth e backline a scelta.' },
  { id: 'studio-3', title: 'Studio 3', text: 'Regia SSL, registrazione e lavorazioni con risorse analogiche; il catalogo comprende pianoforte, Hammond, synth e outboard.' }
];
