import type { HomeImage } from '$lib/home/media';
import { enisslab } from '$lib/productions/studios';
import { mzk, vinylManufacturer } from './places';
import { artistLinks, type ArtistLinks } from './artist-links';
import { collectiveMembers } from './collective-members';

export type Link = { label: string; href: string };

export const roleNames = {
  artist: 'Artista',
  'artistic-project': 'Progetto artistico',
  dj: 'DJ',
  producer: 'Produttore',
  'sound-engineer': 'Tecnico del suono',
  musician: 'Musicista',
  keyboardist: 'Tastierista',
  drummer: 'Batterista',
  percussionist: 'Percussionista',
  videomaker: 'Videomaker',
  director: 'Regista',
  editor: 'Montatore',
  filmmaker: 'Filmmaker',
  'digital-designer': 'Designer digitale',
  'visual-designer': 'Visual designer',
  scenographer: 'Scenografo',
  stagehand: 'Macchinista teatrale'
};

const recordLabelNames = {
  [mzk.id]: mzk.title,
  'leave-music': 'Leave Music'
};

const organizationRoles = {
  'co-founder': 'Cofondatore',
  founder: 'Fondatore',
  contributor: 'Coinvolgimento',
  president: 'Presidente',
  member: 'Membro'
};

export const relationshipNames = {
  resident: 'Resident',
  'residency-guest': 'Ospite in residenza',
  collaboration: 'Collaborazione',
  'collective-artist': 'Artista del collettivo'
};

export type Relationship = keyof typeof relationshipNames;

export type CollectiveProfile = {
  slug: string;
  title: string;
  kind: 'person' | 'artist-project';
  formation?: 'individual' | 'group';
  legalName?: string;
  lead?: { legalName: string; alias: string; bandName: string };
  alias?: string;
  memberSlugs?: readonly string[];
  roles: readonly (keyof typeof roleNames)[];
  professionalTitle?: string;
  relationship?: Relationship;
  skills?: readonly string[];
  activities?: readonly string[];
  projectSlugs?: readonly string[];
  organizations?: readonly { organization: { id: string; title: string }; role: keyof typeof organizationRoles; biographical?: boolean }[];
  affiliations?: readonly { label: keyof typeof recordLabelNames }[];
  photo?: HomeImage;
  links?: Link[];
};

export type ArtistProfile = CollectiveProfile & { kind: 'artist-project'; artistLinks: ArtistLinks; summary?: string; bio?: string };

const italianNames = new Intl.Collator('it');
const compareByTitle = (a: CollectiveProfile, b: CollectiveProfile) => italianNames.compare(a.title, b.title);

const artists: ArtistProfile[] = [
  {
    slug: 'quattordici', title: 'Quattordici', kind: 'artist-project', formation: 'individual', legalName: 'Aurelia Parisse', alias: 'Quattordici', roles: ['artistic-project'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    artistLinks: artistLinks.quattordici
  },
  {
    slug: 'yuman', title: 'Yuman', kind: 'artist-project', formation: 'individual', legalName: 'Yuri Santos Tavares Carloia', alias: 'Yuman', roles: ['artist'], relationship: 'resident',
    affiliations: [{ label: 'leave-music' }],
    artistLinks: artistLinks.yuman
  },
  {
    slug: 'numa-e-i-numeri-a-caso', title: 'Nùma e i Numeri a Caso', kind: 'artist-project', formation: 'group',
    lead: { legalName: 'Lorenzo Pompili', alias: 'Nùma', bandName: 'I Numeri a Caso' },
    roles: ['artistic-project'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    artistLinks: artistLinks.numa
  },
  {
    slug: 'marco-russo', title: 'Marco Russo', kind: 'artist-project', formation: 'individual', legalName: 'Marco Russo', roles: ['artist'], relationship: 'resident',
    affiliations: [{ label: mzk.id }],
    artistLinks: artistLinks.marcoRusso
  },
  {
    slug: 'neel', title: 'Neel', kind: 'artist-project', formation: 'individual', legalName: 'Giuseppe Tillieci', alias: 'Neel', relationship: 'collective-artist',
    roles: ['artist', 'dj', 'producer'],
    professionalTitle: 'Artista e mastering engineer',
    skills: ['Mastering'],
    activities: ['Formazione', 'Mentorship per piccoli gruppi di 3–4 partecipanti', 'Consulenza'],
    organizations: [
      { organization: enisslab, role: 'founder' },
      { organization: vinylManufacturer, role: 'contributor' },
      { organization: { id: 'spazio-disponibile', title: 'Spazio Disponibile' }, role: 'co-founder', biographical: true }
    ],
    bio: 'Neel è il progetto artistico di Giuseppe Tillieci, DJ, produttore e sound engineer. Ha fondato Enisslab, studio dove ha maturato esperienza nella produzione musicale, nella post-produzione, nel mix e nel mastering. Insieme a Donato Dozzy ha fondato l’etichetta Spazio Disponibile, che nel suo catalogo include Movimento EP di Neel.',
    artistLinks: artistLinks.neel
  }
];

export const artistProfiles: readonly ArtistProfile[] = [...artists].sort(compareByTitle);
export const collectiveProfiles: readonly (CollectiveProfile | ArtistProfile)[] =
  [...artistProfiles, ...collectiveMembers].sort(compareByTitle);

export function profileSecondaryNames({ title, legalName, alias, lead }: Pick<CollectiveProfile, 'title' | 'legalName' | 'alias' | 'lead'>) {
  return [...new Set([legalName ?? lead?.legalName, alias])].filter((name): name is string => Boolean(name) && name !== title);
}

export function profileTitle(profile: Pick<CollectiveProfile, 'title' | 'legalName' | 'alias'>) {
  return [profile.title, ...profileSecondaryNames(profile)].join(' — ');
}

export function organizationText({ organization, role }: NonNullable<CollectiveProfile['organizations']>[number]) {
  return `${organizationRoles[role]} · ${organization.title}`;
}

export function affiliationText({ label }: NonNullable<CollectiveProfile['affiliations']>[number]) {
  return recordLabelNames[label];
}
