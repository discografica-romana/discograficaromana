import { options, whenIncludes, whenSelected } from '../groups';
import type { Field, RequestDefinition, Step } from '../types';
import { publicModules, publicPhases } from './catalog';
import { publicStudioPreferences, type PublicRequestKind, type publicAlternativeEntries } from './entry';

export const publicPhaseField = 'public-project-phase';
export const publicModulesField = 'public-project-modules';
export const publicStudioField = 'public-production-studio-preference';
export const publicSpacePurposeField = 'public-space-purpose';

const contactFields = [
  { id: 'public-contact-name', type: 'text', label: 'Nome e cognome', summary: 'contact', required: true },
  { id: 'public-contact-email', type: 'email', label: 'Email', summary: 'contact', required: true },
  { id: 'public-contact-phone', type: 'tel', label: 'Telefono', summary: 'contact' }
] as const satisfies readonly Field[];

const projectInfo = [
  { id: 'public-project-type', type: 'radio', label: 'Che cosa stai sviluppando?', summary: 'contact',
    options: options(['single', 'Singolo'], ['ep', 'EP'], ['album', 'Album'], ['live', 'Progetto live'], ['other', 'Altro / da definire']) },
  { id: 'public-project-references', type: 'text', label: 'Genere o riferimenti musicali', summary: 'contact' },
  { id: 'public-project-link', type: 'url', label: 'Hai qualcosa da farci ascoltare o vedere?', summary: 'contact' },
  { id: 'public-project-note', type: 'textarea', label: "C'è qualcosa che vorresti raccontarci?", summary: 'contact' },
  { id: 'public-project-profile', type: 'radio', label: 'Come ti presenti?', summary: 'contact',
    options: options(['artist', 'Artista o band'], ['professional', 'Professionista'], ['label', 'Etichetta o management'],
      ['organization', 'Organizzazione'], ['other', 'Altro / preferisco non specificare']) },
  { id: 'public-project-entity', type: 'text', label: "Nome dell'artista o dell'organizzazione", summary: 'contact',
    when: whenSelected('public-project-profile', 'artist', 'professional', 'label', 'organization') }
] as const satisfies readonly Field[];

const moduleFields: readonly Field[] = publicModules.flatMap((module) => 'field' in module
  ? [{ ...module.field, when: whenIncludes(publicModulesField, module.value) }]
  : []);

export function publicProjectForm(requirePhase: boolean, includeStudioPreference: boolean) {
  const steps: readonly Step[] = [
    { id: 'project', title: 'Il tuo progetto', items: [
      { id: publicPhaseField, type: 'radio', label: 'A che punto si trova il tuo progetto musicale?',
        help: 'Scegli la situazione che descrive meglio il progetto di cui vorresti parlarci.',
        summary: 'project', options: publicPhases, required: requirePhase }
    ] },
    { id: 'possibilities', title: 'Esplora le possibilità', items: [
      { id: publicModulesField, type: 'checkbox', label: 'Quali possibilità vorresti approfondire?',
        help: 'Puoi scegliere più attività oppure proseguire senza selezionarne nessuna.',
        summary: 'possibilities', options: publicModules },
      ...moduleFields,
      ...(includeStudioPreference ? [studioPreferenceField] : [])
    ] },
    { id: 'contact', title: 'Parliamone', items: [
      { id: 'public-project-info', fields: projectInfo },
      ...contactFields
    ] }
  ];
  return {
    id: 'project', steps,
    summary: {
      sections: steps.map(({ id, title }) => ({ id, title, step: id })),
      action: 'Richiedi un primo confronto'
    }
  } as const satisfies RequestDefinition<'project'> & { summary: { action: string } };
}

const studioPreferenceField = {
  id: publicStudioField, type: 'radio', label: 'Preferenza sullo studio', summary: 'possibilities',
  options: publicStudioPreferences
} as const satisfies Field;

export const publicSpacePurposes = [
  { value: 'use', label: 'Utilizzare uno studio' },
  { value: 'visit', label: 'Organizzare una visita' },
  { value: 'info', label: 'Informazioni su spazi e strumentazione' }
] as const;

export type PublicSpacePurpose = (typeof publicSpacePurposes)[number]['value'];

export const publicAlternativeChoices = [
  { value: 'event', label: 'Eventi e progetti culturali' },
  { value: 'spaces', label: 'Spazi' },
  { value: 'collaboration', label: 'Collaborazioni' },
  { value: 'information', label: 'Altre informazioni' }
] as const satisfies readonly { value: keyof typeof publicAlternativeEntries; label: string }[];

type AlternativeKind = Exclude<PublicRequestKind, 'project' | 'spaces'>;

const alternativeFields = {
  event: [{ id: 'public-event-type', type: 'radio', label: 'Tipologia di evento', summary: 'request',
    options: options(['concert', 'Concerto / showcase'], ['festival', 'Festival / rassegna'], ['workshop', 'Workshop'],
      ['culture', 'Progetto culturale'], ['other', 'Altro / da definire']) }],
  visit: [],
  'space-info': [],
  collaboration: [{ id: 'public-collaboration-interest', type: 'radio', label: 'Interesse per la collaborazione', summary: 'request',
    options: options(['artistic', 'Artistica'], ['professional', 'Professionale'], ['partnership', 'Partnership'],
      ['culture', 'Culturale / formativa'], ['editorial', 'Editoriale'], ['collective', 'Conoscere il collettivo']) }],
  information: []
} as const satisfies Record<AlternativeKind, readonly Field[]>;

const alternativeTitles: Record<AlternativeKind, string> = {
  event: 'Eventi e progetti culturali',
  visit: 'Sopralluogo',
  'space-info': 'Informazioni su spazi e strumentazione',
  collaboration: 'Collaborazioni',
  information: 'Altre informazioni'
};

export const publicSpacesForm = {
  id: 'spaces',
  steps: [{ id: 'request', title: 'Spazi', items: [
    { id: publicSpacePurposeField, type: 'radio', label: 'Spazi', summary: 'request', options: publicSpacePurposes, required: true }
  ] }],
  summary: { sections: [{ id: 'request', title: 'Spazi', step: 'request' }] }
} as const satisfies RequestDefinition<'spaces'>;

export function publicAlternativeForm(kind: AlternativeKind): RequestDefinition<AlternativeKind> {
  const title = alternativeTitles[kind];
  return {
    id: kind,
    steps: [
      { id: 'request', title, items: [
        ...alternativeFields[kind],
        { id: 'public-' + kind + '-note', type: 'textarea', label: kind === 'information' ? 'Messaggio' : 'Nota',
          required: kind === 'information', summary: 'request' },
        { id: 'public-' + kind + '-link', type: 'url', label: 'Link', summary: 'request' }
      ] },
      { id: 'contact', title: 'Parliamone', items: contactFields }
    ],
    summary: { sections: [{ id: 'request', title, step: 'request' }, { id: 'contact', title: 'Parliamone', step: 'contact' }] }
  };
}
