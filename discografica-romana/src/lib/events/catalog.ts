import { ctrlZ, vinylManufacturer } from '$lib/demo/places';
import type { Link } from '$lib/demo/profiles';
import type { HomeImage } from '$lib/home/media';
import { enisslab } from '$lib/productions/studios';

export const networks = [
  { id: 'discografica-romana', label: 'Discografica Romana' },
  { id: vinylManufacturer.id, label: 'AFG' },
  { id: enisslab.id, label: enisslab.title },
  { id: ctrlZ.id, label: 'CTRL-Z' }
] as const;

export type NetworkId = (typeof networks)[number]['id'];

export type EventMedia =
  | { kind: 'poster'; image?: HomeImage }
  | { kind: 'photo'; image: HomeImage; ratio: '4/3' | '16/9' };

type EventInstant = `${string}T${string}${'+' | '-'}${string}:${string}` | `${string}T${string}Z`;
export type EventDate = { day: string } & (
  | { start: EventInstant; end?: EventInstant }
  | { start?: never; end?: never }
);

type EventEntry = {
  slug: string;
  title: string;
  editorialStatus: 'draft' | 'published';
  date?: EventDate;
  networks: readonly NetworkId[];
  type: 'Live' | 'Performance' | 'Incontro' | 'DJ set';
  venue: { name: string; city: string; address?: string };
  summary: string;
  admission?: string;
  cover?: EventMedia;
  participants: readonly { name: string; role: string; href?: string }[];
  credits: readonly { role: string; name: string }[];
  source?: Link & { label: 'Scheda originale' | 'Programma ufficiale' };
  upcomingLink?: Link & { label: 'Biglietti' | 'Prenota' | 'Informazioni' };
  documentation?: {
    photos?: readonly Extract<EventMedia, { kind: 'photo' }>[];
    videos?: readonly Link[];
    articleSlug?: string;
  };
};

const catalog: readonly EventEntry[] = [
  {
    slug: 'ctrl-z-tempo-sotterraneo-ritmo-umano',
    title: 'Ctrl+Z — Tempo sotterraneo, Ritmo Umano',
    editorialStatus: 'published',
    date: { day: '2025-11-14', start: '2025-11-14T21:30:00+01:00', end: '2025-11-15T02:30:00+01:00' },
    networks: [ctrlZ.id],
    type: 'Live',
    venue: { name: 'La Redazione di Scomodo', city: 'Roma', address: 'Via Carlo Emanuele I, 26' },
    summary: 'Una serata che mette in relazione musica dal vivo, danza e arti visive, con Quattordici e gli altri artisti del programma.',
    admission: 'Contributo agli artisti',
    participants: [
      { name: 'solamente', role: 'Apertura' },
      { name: 'Quattordici', role: 'Live', href: '/artists/quattordici' },
      { name: 'Egeeno', role: 'DJ set' }
    ],
    credits: [{ role: 'Promoter', name: 'Scomodo' }],
    source: { label: 'Scheda originale', href: 'https://ra.co/events/2301863' }
  },
  {
    slug: 'punto-critico-quattordici-castelletto-art-fest',
    title: 'Punto Critico — Quattordici al Castelletto Art Fest',
    editorialStatus: 'published',
    date: { day: '2026-11-08', start: '2026-11-08T21:00:00+01:00' },
    networks: [ctrlZ.id],
    type: 'Performance',
    venue: { name: 'Castello di Lunghezza', city: 'Roma', address: 'Via della Tenuta del Cavaliere, 230' },
    summary: 'L’anteprima dal vivo di Punto Critico porta Quattordici al Castelletto Art Fest, con il trio elettronico e il corpo di ballo CTRL+Z.',
    admission: 'Gratuito',
    participants: [
      { name: 'Aurelia Parisse / Quattordici', role: 'Trio elettronico', href: '/artists/quattordici' },
      { name: 'Nicholas Rutigliano', role: 'Trio elettronico', href: '/about#nicholas-rutigliano' },
      { name: 'Michael Tonanzi', role: 'Trio elettronico', href: '/about#michael-tonanzi' },
      { name: ctrlZ.title, role: 'Coreografie ed esecuzione del corpo di ballo' }
    ],
    credits: [{ role: 'Cura del festival', name: 'PROTEO ETS' }],
    source: { label: 'Programma ufficiale', href: 'https://culture.roma.it/appuntamento/appuntamenti-del-8-novembre/' }
  }
];

export const publishedEvents = catalog.filter((event) => event.editorialStatus === 'published');
export const retiredEventSlugs = ['ascolti-in-sala', 'studio-aperto'];

export const eventHref = (slug: string) => '/events/' + slug;
export const networkLabels = (ids: readonly NetworkId[]) =>
  networks.filter(({ id }) => ids.includes(id)).map(({ label }) => label).join(' · ');
