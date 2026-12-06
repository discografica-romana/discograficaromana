import type { HomeImage } from '$lib/home/media';
import { homeStudios } from '$lib/productions/studios';

type NetworkEntry = {
  id: string;
  title: string;
  summary: string;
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

export const mzk = { id: 'mzk', title: 'MZK', summary: 'Etichetta discografica.' } as const;
export const spaceCadets = { id: 'space-cadets', title: 'Space Cadets', summary: 'Distribuzione fisica.' } as const;
export const replayFilmmaker = { id: 'replay-filmmaker', title: 'Replay Filmmaker', summary: 'Fotografia e filmmaking.' } as const;
export const ctrlZ = { id: 'ctrl-z', title: 'CTRL+Z', summary: 'Live, jam e scena musicale romana.' } as const;

export const productionNetwork: readonly NetworkEntry[] = [
  mzk,
  { ...vinylManufacturer, summary: 'Produzione del vinile.' },
  spaceCadets,
  replayFilmmaker,
  ctrlZ,
  { id: 'micol-salomone', title: 'Micol Salomone', summary: 'Web design, accessibilità e grafica.' },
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

export const studios = [
  { title: 'Studio di registrazione e mix', summary: 'Per riprese, sovraincisioni e ascolto dei materiali.' },
  { title: 'Sale di preproduzione', summary: 'Per scrittura, arrangiamento e prove prima della registrazione.' },
  { title: 'Spazi per riprese e live', summary: 'Per realizzare sessioni video e presentare un lavoro dal vivo.' }
];
