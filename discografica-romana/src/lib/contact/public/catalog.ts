import { options } from '../groups';
import type { Field } from '../types';

export const phaseGroups = {
  development: 'Sviluppo',
  production: 'Produzione',
  release: 'Finalizzazione e uscita',
  other: 'Altre situazioni'
} as const;

export const publicPhases = [
  { value: 'idea', group: 'development', label: "Ho un'idea da sviluppare", description: 'Non ho ancora del materiale musicale definito.' },
  { value: 'writing', group: 'development', label: 'Sto scrivendo i brani', description: 'Ho testi, composizioni o bozze ancora da completare.' },
  { value: 'written', group: 'development', label: 'Ho già scritto i brani', description: 'Devo ancora svilupparne arrangiamenti e sonorità.' },
  { value: 'demo', group: 'production', label: 'Ho delle demo o delle preproduzioni', description: 'Ho già iniziato a definire la forma sonora dei brani.' },
  { value: 'recording', group: 'production', label: 'Ho iniziato a registrare', description: 'Le registrazioni sono ancora da completare.' },
  { value: 'recorded', group: 'production', label: 'Ho completato le registrazioni', description: 'Ho il materiale audio da rifinire o missare.' },
  { value: 'mixed', group: 'release', label: 'Ho già i mix definitivi', description: 'Il materiale è pronto per il mastering.' },
  { value: 'mastered', group: 'release', label: 'Ho già i master definitivi', description: 'Il materiale audio è pronto per la pubblicazione.' },
  { value: 'published', group: 'release', label: 'Ho già pubblicato il progetto', description: 'Vorrei valorizzarlo o svilupparlo ulteriormente.' },
  { value: 'varied', group: 'other', label: 'I brani sono in fasi differenti', description: "Il progetto non si trova in un'unica fase." },
  { value: 'unknown', group: 'other', label: 'Non saprei definire la fase', description: 'Preferirei confrontarmi con qualcuno.' }
] as const satisfies readonly { value: string; group: keyof typeof phaseGroups; label: string; description: string }[];

export type PublicPhase = (typeof publicPhases)[number]['value'];

export const publicAreas = {
  development: 'Sviluppo e produzione',
  postproduction: 'Postproduzione',
  identity: 'Identità e contenuti',
  release: 'Pubblicazione e valorizzazione',
  spaces: 'Spazi e modalità di lavoro'
} as const;

export type PublicArea = keyof typeof publicAreas;

export const publicVideoInterests = [
  { value: 'music-video', label: 'Videoclip' },
  { value: 'live-session', label: 'Live session' },
  { value: 'social', label: 'Contenuti social e promozionali' },
  { value: 'documentary', label: 'Documentario e storytelling' },
  { value: 'event', label: 'Documentazione di un evento' },
  { value: 'advertising', label: 'Produzione pubblicitaria' },
  { value: 'other', label: 'Altro / da definire' }
] as const;

export const videoInterestsField = 'public-video-interests';

export const publicModules = [
  { value: 'development', area: 'development', label: 'Direzione artistica e scrittura' },
  { value: 'arrangement', area: 'development', label: 'Arrangiamento e preproduzione' },
  { value: 'production', area: 'development', label: 'Produzione musicale' },
  { value: 'recording', area: 'development', label: 'Registrazione' },
  { value: 'mix', area: 'postproduction', label: 'Editing e mix' },
  { value: 'mastering', area: 'postproduction', label: 'Mastering' },
  { value: 'design', area: 'identity', label: 'Grafica e identità visiva', field: {
    id: 'public-design-identity', type: 'radio', label: "Hai già un'identità visiva?", summary: 'possibilities',
    options: options(['yes', 'Sì'], ['partial', 'In parte'], ['no', 'No'], ['unknown', 'Da definire'])
  } },
  { value: 'photo', area: 'identity', label: 'Fotografia e shooting' },
  { value: 'video', area: 'identity', label: 'Video e live session', field: {
    id: videoInterestsField, type: 'checkbox', label: 'Quali contenuti ti interessano?', summary: 'possibilities',
    options: publicVideoInterests
  } },
  { value: 'web', area: 'identity', label: 'Web' },
  { value: 'vinyl', area: 'release', label: 'Produzione di vinili' },
  { value: 'distribution', area: 'release', label: 'Pubblicazione e distribuzione', field: {
    id: 'public-distribution-interests', type: 'checkbox', label: 'Che cosa vorresti approfondire?', summary: 'possibilities',
    options: options(['new', 'Nuova uscita'], ['catalog', 'Catalogo esistente'], ['plan', 'Piano di pubblicazioni'],
      ['digital', 'Distribuzione digitale'], ['physical', 'Distribuzione fisica'], ['unknown', 'Da definire'])
  } },
  { value: 'promotion', area: 'release', label: 'Comunicazione e promozione' },
  { value: 'live', area: 'release', label: 'Presentazione del progetto dal vivo' },
  { value: 'residency', area: 'spaces', label: 'Residenza artistica' },
  { value: 'studio', area: 'spaces', label: 'Utilizzo degli studi' }
] as const satisfies readonly { value: string; area: PublicArea; label: string; field?: Field }[];

export type PublicModule = (typeof publicModules)[number]['value'];

const suggestions: Readonly<Record<PublicPhase, readonly PublicModule[]>> = {
  idea: ['development', 'arrangement', 'residency'],
  writing: ['development', 'arrangement', 'residency'],
  written: ['arrangement', 'production', 'recording', 'residency'],
  demo: ['arrangement', 'production', 'recording', 'residency'],
  recording: ['recording', 'mix', 'studio'],
  recorded: ['mix', 'mastering', 'design'],
  mixed: ['mastering', 'design', 'photo', 'vinyl'],
  mastered: ['vinyl', 'distribution', 'design', 'photo', 'video', 'promotion', 'live'],
  published: ['promotion', 'live', 'photo', 'video', 'distribution', 'design'],
  varied: ['development', 'production', 'mix', 'distribution'],
  unknown: ['development', 'production', 'distribution']
};

export function suggestPublicModules(phase: PublicPhase | undefined): readonly PublicModule[] {
  return phase ? suggestions[phase] : [];
}

export const publicNavigationCopy = {
  skipPhase: 'So già cosa vorrei approfondire',
  alternative: 'La mia richiesta non riguarda un progetto musicale',
  otherPossibilities: 'Esplora altre possibilità',
  addProjectInfo: 'Aggiungi informazioni sul progetto'
} as const;
