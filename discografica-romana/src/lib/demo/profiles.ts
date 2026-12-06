import type { HomeImage } from '$lib/home/media';
import { enisslab } from '$lib/productions/studios';
import { mzk, vinylManufacturer } from './places';

export type Link = { label: string; href: string };

export const roleNames = {
  artist: 'Artista',
  'artistic-project': 'Progetto artistico',
  dj: 'DJ',
  producer: 'Produttore',
  'sound-engineer': 'Sound engineer'
};

const recordLabelNames = {
  [mzk.id]: mzk.title,
  'leave-music': 'Leave Music',
  'spazio-disponibile': 'Spazio Disponibile'
};

const organizationRoles = {
  founder: 'Fondatore',
  contributor: 'Coinvolgimento'
};

export const relationshipNames = {
  resident: 'Resident',
  'residency-guest': 'Ospite in residenza',
  collaboration: 'Collaborazione'
};

export type Relationship = keyof typeof relationshipNames;

export type CollectiveProfile = {
  slug: string;
  title: string;
  roles: readonly (keyof typeof roleNames)[];
  relationship?: Relationship;
  skills?: readonly string[];
  activities?: readonly string[];
  projectSlugs?: readonly string[];
  organizations?: readonly { organization: { id: string; title: string }; role: keyof typeof organizationRoles }[];
  affiliations?: readonly { label: keyof typeof recordLabelNames; role?: 'co-founder' }[];
  photo?: HomeImage;
  links?: Link[];
  references?: Link[];
};

export const collectiveProfiles: readonly CollectiveProfile[] = [
  {
    slug: 'quattordici', title: 'Quattordici', roles: ['artistic-project'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    links: [{ label: 'Sito ufficiale', href: 'https://quattordici.wtf/' }]
  },
  {
    slug: 'yuman', title: 'Yuman', roles: ['artist'], relationship: 'resident',
    affiliations: [{ label: 'leave-music' }],
    links: [{ label: 'Sito ufficiale', href: 'https://yumanmusic.com/it' }]
  },
  {
    slug: 'numa-e-i-numeri-a-caso', title: 'Nùma e i Numeri a Caso', roles: ['artistic-project'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    links: [{ label: 'Sito ufficiale', href: 'https://www.numeriacaso.it/' }]
  },
  {
    slug: 'marco-russo', title: 'Marco Russo', roles: ['artist'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    links: [{ label: 'Sito ufficiale', href: 'https://www.marcorussomusic.it/' }]
  },
  {
    slug: 'neel', title: 'Neel — Giuseppe Tillieci', roles: ['artist', 'dj', 'producer', 'sound-engineer'],
    skills: ['Produzione', 'mix', 'mastering'],
    activities: ['Distribuzione discografica'],
    organizations: [
      { organization: enisslab, role: 'founder' },
      { organization: vinylManufacturer, role: 'contributor' }
    ],
    affiliations: [{ label: 'spazio-disponibile', role: 'co-founder' }],
    references: [{ label: 'Biografia su Resident Advisor', href: 'https://it.ra.co/dj/neel/biography' }]
  }
];

export function isArtistProfile({ roles }: CollectiveProfile) {
  return roles.includes('artist') || roles.includes('artistic-project');
}

export function organizationText({ organization, role }: NonNullable<CollectiveProfile['organizations']>[number]) {
  return `${organizationRoles[role]} · ${organization.title}`;
}

export function affiliationText({ label, role }: NonNullable<CollectiveProfile['affiliations']>[number]) {
  return role === 'co-founder' ? `Cofondatore · ${recordLabelNames[label]}` : recordLabelNames[label];
}
