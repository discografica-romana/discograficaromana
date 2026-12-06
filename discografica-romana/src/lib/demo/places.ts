import type { HomeImage } from '$lib/home/media';

export const host: { title: string; summary: string; href: string; photo?: HomeImage } = {
  title: 'Muziki Factory',
  summary: 'Gli studi e gli spazi di Muziki Factory, a Formello, ospitano il lavoro del collettivo.',
  href: 'https://www.muziki.it/'
};

export const vinylManufacturer = {
  title: 'AFG Record Manufacturing',
  summary: 'Realtà di Formello specializzata nella produzione di dischi in vinile.',
  href: 'https://afgmediacompany.com/it/'
};

export const productionNetwork: { title: string; summary: string; href?: string; logo?: string }[] = [
  { title: vinylManufacturer.title, summary: 'Produzione del vinile.', href: vinylManufacturer.href },
  { title: 'Space Cadets', summary: 'Distribuzione fisica.' },
  { title: 'Replay Filmmaker', summary: 'Fotografia e filmmaking.' },
  { title: 'CTRL+Z', summary: 'Live, jam e scena musicale romana.' },
  { title: 'Micol Salomone', summary: 'Web design, accessibilità e grafica.' },
  { title: 'Rete di fornitori', summary: 'Home studio, cartotecniche, tipografie e spazi culturali.' }
];

export const network: { title: string; summary: string; href?: string }[] = [
  { title: 'Quiet Chaos', summary: 'Una delle realtà della rete di Discografica Romana.' },
  vinylManufacturer
];

export const studios = [
  { title: 'Studio di registrazione e mix', summary: 'Per riprese, sovraincisioni e ascolto dei materiali.' },
  { title: 'Sale di preproduzione', summary: 'Per scrittura, arrangiamento e prove prima della registrazione.' },
  { title: 'Spazi per riprese e live', summary: 'Per realizzare sessioni video e presentare un lavoro dal vivo.' }
];
