import { ctrlZ, mzk, scenography, vinylManufacturer } from './places';
import { bimboRecords, quietChaos } from '$lib/productions/studios';
import type { CollectiveProfile } from './profiles';

const members: readonly Omit<CollectiveProfile, 'kind' | 'legalName'>[] = [
  {
    slug: 'cristian-buccioli', title: 'Cristian Buccioli', alias: 'Bimbo', roles: [],
    organizations: [{ organization: bimboRecords, role: 'founder' }],
    links: [{ label: 'LinkedIn', href: 'https://it.linkedin.com/in/cristian-buccioli-37356969' }]
  },
  {
    slug: 'marco-gargani', title: 'Marco Gargani', alias: 'Mark Fender', roles: [],
    organizations: [{ organization: mzk, role: 'founder' }],
    links: [{ label: 'LinkedIn', href: 'https://it.linkedin.com/in/marco-gargani-markfender-28a0503a' }]
  },
  {
    slug: 'claudio-giordano', title: 'Claudio Giordano', roles: ['musician', 'keyboardist'],
    organizations: [
      { organization: { id: 'muziki-associazione', title: 'Muziki associazione culturale' }, role: 'president' },
      { organization: quietChaos, role: 'member' }
    ],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/cl_audio._/' }]
  },
  {
    slug: 'michael-tonanzi', title: 'Michael Tonanzi', alias: 'Vong Drums',
    roles: ['drummer', 'percussionist', 'producer'], activities: ['Comunicazione DR'],
    organizations: [
      { organization: ctrlZ, role: 'founder' },
      { organization: quietChaos, role: 'member' }
    ],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/vong_drums/' }]
  },
  {
    slug: 'nicholas-rutigliano', title: 'Nicholas Rutigliano', alias: 'Freddo', roles: ['musician', 'videomaker', 'sound-engineer'],
    organizations: [{ organization: quietChaos, role: 'founder' }],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/nicho.cold/' }]
  },
  {
    slug: 'andrea-ferrari', title: 'Andrea Ferrari', roles: [],
    organizations: [{ organization: { id: vinylManufacturer.id, title: 'AFG' }, role: 'founder' }],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/andrea.low_gravity/' }]
  },
  {
    slug: 'jacopo-mancini', title: 'Jacopo Mancini', roles: ['director', 'editor', 'filmmaker'],
    organizations: [{ organization: { id: 'replay-film-studio', title: 'Replay Film Studio' }, role: 'founder' }],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/jacopomancini_ar/' }]
  },
  {
    slug: 'micol-salomone', title: 'Micol Salomone', roles: ['digital-designer', 'visual-designer'],
    skills: ['UI/UX design per siti web e applicazioni', 'accessibilità digitale', 'grafica'], activities: ['Comunicazione DR'],
    links: [
      { label: 'LinkedIn', href: 'https://it.linkedin.com/in/micolsalomone' },
      { label: 'Instagram', href: 'https://www.instagram.com/micolsalomone/' }
    ]
  },
  {
    slug: 'luca-giordano', title: 'Luca Giordano', roles: ['scenographer', 'stagehand'],
    links: [{ label: 'Instagram', href: 'https://www.instagram.com/grd_lcu/' }]
  }
];

export const collectiveMembers: readonly CollectiveProfile[] = members.map((member) => ({
  ...member,
  activities: scenography.people.includes(member.slug)
    ? [...(member.activities ?? []), 'Referente per falegnameria e scenografia']
    : member.activities,
  kind: 'person',
  legalName: member.title
}));
