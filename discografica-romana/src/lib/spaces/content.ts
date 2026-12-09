import { vinylManufacturer } from '$lib/demo/places';
import { collectiveProfiles } from '$lib/demo/profiles';
import type { HomeImage } from '$lib/home/media';
import { bimboRecords, enisslab, quietChaos, type MusicStudioId } from '$lib/productions/studios';

export const spacesPhotos: Partial<Record<'panorama' | 'factory-interiors' | 'factory-life' | 'afg', HomeImage>> = {};

const studioActivities: Record<MusicStudioId, readonly string[]> = {
  'bimbo-records': ['Mix e mastering', 'Banco analogico', 'Piano, Hammond, lavorazioni su nastro e Dolby Atmos'],
  enisslab: ['Produzione e post-produzione', 'Mix e mastering', 'Sintesi e ricerca sonora'],
  'quiet-chaos': ['Arrangiamento', 'Sound design', 'Sperimentazione e sviluppo dei progetti', 'Mix e mastering']
};

export const productionStudios = [bimboRecords, enisslab, quietChaos].map((studio) => ({
  ...studio,
  activities: studioActivities[studio.id],
  people: collectiveProfiles
    .filter((person) => person.organizations?.some(({ organization }) => organization.id === studio.id))
    .sort((a, b) => Number(b.organizations?.some(({ organization, role }) => organization.id === studio.id && role === 'founder'))
      - Number(a.organizations?.some(({ organization, role }) => organization.id === studio.id && role === 'founder')))
}));

export const afgFounders = collectiveProfiles.filter((person) => person.organizations?.some(
  ({ organization, role }) => organization.id === vinylManufacturer.id && role === 'founder'
));

export const equipment: readonly { id: string; label: string; photo?: HomeImage }[] = [
  { id: 'recording', label: 'Registrazione' },
  { id: 'instruments', label: 'Strumenti musicali' },
  { id: 'synths', label: 'Sintetizzatori' },
  { id: 'outboard', label: 'Outboard' },
  { id: 'monitoring', label: 'Ascolto e mix' },
  { id: 'analog', label: 'Tecnologie analogiche' },
  { id: 'audiovisual', label: 'Produzione audiovisiva' },
  { id: 'lighting-staging', label: 'Illuminazione e allestimenti' },
  { id: 'scenery', label: 'Lavorazione scenografica' }
];
