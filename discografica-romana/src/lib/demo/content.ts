import { artistProfiles, type ArtistProfile, type Link, type Relationship } from './profiles';

export type { Link } from './profiles';
export type Artwork = 'grooves' | 'signal' | 'grid' | 'rings';

export type Artist = Pick<ArtistProfile, 'slug' | 'title'> & Partial<ArtistProfile> & {
  summary?: string;
  bio?: string;
  art?: Artwork;
  project?: { title: string; text: string };
  demo?: true;
};

export const artists: Artist[] = [
  ...artistProfiles,
  {
    slug: 'ospite-a', title: 'Ospite A', summary: 'Una residenza breve per trasformare appunti in demo.',
    bio: 'Un ospite immaginario arriva con bozze da riascoltare insieme e un obiettivo per la sessione.',
    relationship: 'residency-guest', art: 'rings', demo: true,
    project: { title: 'Tre giorni in studio', text: 'Una residenza dimostrativa dedicata a due brani e alla documentazione del processo.' }
  },
  {
    slug: 'collaborazione-a', title: 'Collaborazione A', summary: 'Un incontro tra un progetto musicale e uno sguardo visivo.',
    bio: 'Un esempio di collaborazione puntuale tra un ensemble e un team video intorno a una ripresa dal vivo.',
    relationship: 'collaboration', art: 'signal', demo: true,
    project: { title: 'Una take, due camere', text: 'Un progetto immaginario pensato per raccontare un brano in presa diretta.' }
  }
];

export const relationships: Record<Exclude<Relationship, 'collective-artist'>, string> = {
  resident: 'Esempio di un percorso continuativo di ricerca e produzione con il collettivo.',
  'residency-guest': 'Esempio di un periodo di lavoro negli spazi di DR, con tempi e obiettivi concordati.',
  collaboration: 'Esempio di un lavoro condiviso intorno a un singolo progetto.'
};

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}
