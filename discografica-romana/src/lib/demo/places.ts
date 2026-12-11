import type { HomeImage } from '$lib/home/media';
import { homeStudios } from '$lib/productions/studios';

type NetworkEntry = {
  id: string;
  title: string;
  summary: string;
  activity?: string;
  href?: string;
  logo?: string;
};

export const host: NetworkEntry & { href: string; photo?: HomeImage } = {
  id: 'muziki-factory',
  title: 'Muziki Factory',
  summary: 'Gli studi e gli spazi di Muziki Factory, a Formello, ospitano il lavoro del collettivo.',
  href: 'https://www.muziki.it/'
};

export const vinylManufacturer = {
  id: 'afg',
  title: 'AFG Record Manufacturing',
  summary: 'Realtà di Formello specializzata nella produzione di dischi in vinile.',
  href: 'https://afgmediacompany.com/it/'
};

export const mzk = { id: 'mzk', title: 'MZK Lab', summary: 'Etichetta discografica, produzione discografica ed editoria musicale.' } as const;
export const spaceCadets = {
  id: 'space-cadets',
  title: 'Space Cadets',
  activity: 'Distribuzione discografica',
  summary: "Realtà specializzata nella distribuzione fisica di musica elettronica indipendente, con particolare attenzione ai territori dell'ambient, della techno e della musica sperimentale."
} as const satisfies NetworkEntry;
export const replayFilmmaker = { id: 'replay-filmmaker', title: 'Replay Filmmaker', summary: 'Fotografia e filmmaking.' } as const;
export const ctrlZ = { id: 'ctrl-z', title: 'CTRL+Z', summary: 'Live, jam e scena musicale romana.' } as const;

export const scenography = {
  id: 'scenography',
  title: 'Falegnameria e scenografia',
  summary: 'Realizzazione di elementi scenici e allestimenti per produzioni artistiche, audiovisive e culturali.',
  people: ['cristian-buccioli', 'luca-giordano']
};

export const productionNetwork: readonly NetworkEntry[] = [
  mzk,
  { ...vinylManufacturer, summary: 'Produzione del vinile.' },
  spaceCadets,
  replayFilmmaker,
  ctrlZ,
  { id: 'micol-salomone', title: 'Micol Salomone', summary: 'UI/UX design per siti web e applicazioni, grafica e accessibilità digitale.', href: '/about#micol-salomone' },
  { id: 'suppliers', title: 'Rete di fornitori', summary: 'Home studio, cartotecniche, tipografie e spazi culturali.' }
];

export const collectiveNetwork: readonly NetworkEntry[] = [
  { ...host, summary: 'Luogo ospitante.' },
  ...homeStudios.map((studio) => ({
    ...studio,
    summary: studio.id === 'bimbo-records' ? 'Studio e risorse analogiche.' : studio.overview
  })),
  ...productionNetwork.map((entry) => entry.id === 'suppliers' ? { ...entry, summary: 'Risorse complementari.' } : entry)
];
