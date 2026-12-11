import { publicModules, publicVideoInterests, type PublicArea, type PublicModule } from './catalog';
import { musicStudios, type MusicStudioId } from '../../productions/studios';

const detailSources = {
  '/services/project-development': 'progetto-musicale',
  '/residencies': 'residenza',
  '/services/vinile': 'vinile',
  '/services/produzione-musicale': 'produzione',
  '/services/foto-video-live-session': 'audiovisivo',
  '/services/distribuzione-uscita': 'uscita',
  '/services/eventi-progetti-culturali': 'evento'
} as const;

export type PublicDetailSource = (typeof detailSources)[keyof typeof detailSources];
type PublicContactSource = PublicDetailSource | 'studi' | 'collaborazione' | 'orientamento' | 'informazioni';

export function publicContactHref(...[source, purpose]: [PublicContactSource] | ['studi', 'use' | 'visit' | 'info']) {
  const params = new URLSearchParams({ richiesta: source });
  if (purpose) params.set('esigenza', purpose);
  return '/contact?' + params;
}

export const publicStudioPreferences = musicStudios.map(({ id, title }) => ({ value: id, label: title }));
export type PublicStudioPreference = MusicStudioId;
type VideoInterest = (typeof publicVideoInterests)[number]['value'];

export type PublicRequestKind = 'project' | 'event' | 'spaces' | 'visit' | 'space-info' | 'collaboration' | 'information';
type ProjectSource = 'generic' | 'progetto-musicale' | 'residenza' | 'vinile' | 'produzione' | 'audiovisivo' | 'uscita' | 'studi' | 'orientamento';
export type PublicEntry =
  | { kind: 'project'; source: ProjectSource; start: 'assessment' | 'possibilities';
      modules?: readonly PublicModule[]; areas?: readonly PublicArea[]; related?: readonly PublicModule[];
      videoInterests?: readonly VideoInterest[]; studioPreference?: PublicStudioPreference; seekConversation?: true }
  | { kind: 'event'; source: 'evento' }
  | { kind: 'spaces' | 'visit'; source: 'studi' }
  | { kind: 'collaboration'; source: 'collaborazione' }
  | { kind: 'space-info' | 'information'; source: 'alternative' };

export const publicAlternativeEntries = {
  event: { kind: 'event', source: 'evento' },
  spaces: { kind: 'spaces', source: 'studi' },
  collaboration: { kind: 'collaboration', source: 'collaborazione' },
  information: { kind: 'information', source: 'alternative' }
} as const satisfies Record<string, PublicEntry>;

export const publicAlternativeHrefs = {
  event: publicContactHref('evento'),
  spaces: publicContactHref('studi'),
  collaboration: publicContactHref('collaborazione'),
  information: publicContactHref('informazioni')
} satisfies Record<keyof typeof publicAlternativeEntries, string>;

const activityModules = {
  writing: 'development',
  production: 'production',
  recording: 'recording',
  editing: 'mix',
  mix: 'mix',
  mastering: 'mastering'
} as const satisfies Record<string, PublicModule>;

function lookup<T extends Record<string, unknown>>(table: T, key: string): T[keyof T] | undefined {
  return Object.hasOwn(table, key) ? table[key as keyof T] : undefined;
}

export function resolvePublicEntry(url: URL, studioFromCard?: string): PublicEntry {
  const pathname = url.pathname.replace(/\/$/, '');
  const source = pathname === '/contact' ? url.searchParams.get('richiesta') : lookup(detailSources, pathname);
  switch (source) {
    case 'progetto-musicale':
    case 'orientamento':
      return { kind: 'project', source, start: 'assessment' };
    case 'residenza':
      return { kind: 'project', source, start: 'possibilities', modules: ['residency'] };
    case 'vinile':
      return { kind: 'project', source, start: 'possibilities', modules: ['vinyl'] };
    case 'uscita':
      return { kind: 'project', source, start: 'possibilities', modules: ['distribution'], related: ['vinyl', 'design', 'promotion'] };
    case 'produzione': {
      const requested = url.searchParams.getAll('attivita');
      const matches = new Set<PublicModule | undefined>(requested.map((value) => lookup(activityModules, value)));
      const modules = publicModules.filter(({ value }) => matches.has(value)).map(({ value }) => value);
      const studioPreference = publicStudioPreferences.find(({ value }) => value === studioFromCard)?.value;
      return {
        kind: 'project', source, start: 'possibilities', areas: ['development', 'postproduction'], modules,
        studioPreference,
        seekConversation: !modules.length && requested.includes('guidance') ? true : undefined
      };
    }
    case 'audiovisivo': {
      const requested = url.searchParams.getAll('tipo');
      const videoInterests = publicVideoInterests.filter(({ value }) => requested.includes(value)).map(({ value }) => value);
      const modules: PublicModule[] = [];
      if (requested.includes('shooting')) modules.push('photo');
      if (videoInterests.length) modules.push('video');
      return { kind: 'project', source, start: 'possibilities', areas: ['identity'], modules, videoInterests };
    }
    case 'evento':
      return publicAlternativeEntries.event;
    case 'studi': {
      const purpose = url.searchParams.get('esigenza');
      if (purpose === 'use') return { kind: 'project', source, start: 'possibilities', modules: ['studio'] };
      if (purpose === 'info') return { kind: 'space-info', source: 'alternative' };
      return { kind: purpose === 'visit' ? 'visit' : 'spaces', source };
    }
    case 'altro':
    case 'collaborazione':
      return publicAlternativeEntries.collaboration;
    case 'informazioni':
      return publicAlternativeEntries.information;
    default:
      return { kind: 'project', source: 'generic', start: 'assessment' };
  }
}
