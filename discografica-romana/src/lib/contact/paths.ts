import { budgetFields, contactFields, profileFields, timingFields, whenSelected } from './groups';
import type { ChoiceId } from './choices';
import type { Answers, Path } from './types';
import { residencyPath } from './residency';
import { studioPrefill, studiosPath } from './studios';
import { vinylPath } from './vinyl';
import { musicActivities, musicProductionPath } from './music-production';
import { audiovisualProductionPath, contentTypes } from './audiovisual-production';
import { releasePath } from './release';
import { eventsPath } from './events';
import { collaborationPath } from './collaboration';

export const projectPath = {
  id: 'progetto-musicale',
  kicker: "DALL'IDEA ALL'USCITA",
  title: 'Sviluppa il tuo progetto musicale.',
  intro: 'Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze.',
  access: 'Raccontaci il tuo progetto',
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [profileFields(true, 'profile')] },
    {
      id: 'project', title: 'Raccontaci il progetto', short: 'Progetto',
      items: [
        {
          id: 'project-type', label: 'Che cosa stai sviluppando?', type: 'radio', required: true, summary: 'project',
          options: [
            { value: 'single', label: 'Singolo' },
            { value: 'ep', label: 'EP' },
            { value: 'album', label: 'Album' },
            { value: 'audiovisual', label: 'Progetto audiovisivo' },
            { value: 'live', label: 'Progetto live' },
            { value: 'experimental', label: 'Progetto sperimentale' },
            { value: 'other', label: 'Altro' },
            { value: 'undefined', label: 'Ancora da definire' }
          ]
        },
        { id: 'other-project-type', label: 'Specifica la tipologia del progetto.', type: 'text', required: true, when: whenSelected('project-type', 'other'), summary: 'project' },
        { id: 'project-name', label: 'Titolo o nome del progetto', type: 'text', summary: 'project' },
        {
          id: 'project-stage', label: 'A che punto sei?', type: 'radio', required: true, summary: 'project',
          options: [
            { value: 'idea', label: "Ho un'idea da sviluppare" },
            { value: 'writing', label: 'Sto scrivendo o arrangiando' },
            { value: 'demos', label: 'Ho già delle demo' },
            { value: 'recordings', label: 'Ho già delle registrazioni' },
            { value: 'finalizing', label: 'Ho del materiale da finalizzare' },
            { value: 'ready', label: 'Il materiale è pronto per essere pubblicato' },
            { value: 'unknown', label: 'Non saprei definire la fase' }
          ]
        },
        {
          id: 'activities', label: 'Su quali aspetti vorresti lavorare?', type: 'checkbox', required: true,
          help: 'Puoi selezionare più risposte.', summary: 'activities',
          options: [
            { value: 'direction', label: 'Direzione artistica e sviluppo del progetto' },
            { value: 'writing', label: 'Scrittura e arrangiamento' },
            { value: 'production', label: 'Produzione musicale e registrazione' },
            { value: 'mix', label: 'Mix e mastering' },
            { value: 'residency', label: 'Residenza artistica' },
            { value: 'physical', label: 'Produzione di un supporto fisico' },
            { value: 'digital', label: 'Distribuzione digitale' },
            { value: 'visual', label: 'Foto, video e identità visiva' },
            { value: 'live', label: 'Preparazione live' },
            { value: 'guidance', label: 'Ho bisogno di orientamento' }
          ]
        },
        { id: 'idea', label: 'Raccontaci la tua idea', type: 'textarea', required: true, placeholder: 'Da dove nasce il progetto? Che cosa vorresti ottenere?', summary: 'project' },
        { id: 'materials', label: 'Link a materiali di riferimento', type: 'url', placeholder: 'https://', summary: 'project' },
        timingFields('timing'),
        budgetFields('timing')
      ]
    },
    { id: 'contact', title: 'I tuoi contatti', short: 'Contatti', heading: 'Come possiamo contattarti?', items: [contactFields('contact')] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Richiedi un primo incontro',
    note: 'Un primo confronto per comprendere il progetto e individuare insieme il percorso più adatto.',
    sections: [
      { id: 'profile', title: 'Profilo', step: 'profile' },
      { id: 'project', title: 'Progetto', step: 'project' },
      { id: 'activities', title: 'Attività richieste', step: 'project' },
      { id: 'timing', title: 'Tempistiche e budget', step: 'project' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;

const interests = [
  { value: 'record', label: 'Scrivere e registrare musica', destination: 'produzione' },
  { value: 'produce', label: 'Produrre e arrangiare brani', destination: 'produzione' },
  { value: 'studio', label: 'Utilizzare uno studio', destination: 'studi' },
  { value: 'gear', label: 'Sperimentare con strumenti e tecnologie', destination: 'studi' },
  { value: 'publish', label: 'Pubblicare musica', destination: 'uscita' },
  { value: 'vinyl', label: 'Realizzare un vinile', destination: 'vinile' },
  { value: 'visual', label: 'Realizzare fotografie e video', destination: 'audiovisivo' },
  { value: 'events', label: 'Organizzare eventi', destination: 'evento' }
] as const satisfies readonly { value: string; label: string; destination: ChoiceId }[];

const showInterests = whenSelected('reason', 'idea', 'music', 'possibilities', 'activity');
const ideaLabels: Record<string, string> = {
  activity: 'Quali informazioni vorresti ricevere?',
  collective: 'Che cosa vorresti conoscere della nostra realtà?',
  other: 'Come possiamo aiutarti?'
};

export const orientationPath = {
  id: 'orientamento',
  kicker: 'PARLIAMONE',
  title: 'Non devi avere già tutte le risposte.',
  intro: "Hai un'idea, una curiosità o un progetto che non sai ancora come sviluppare? Raccontaci da dove parti. Possiamo aiutarti a individuare il percorso più adatto alle tue esigenze.",
  access: 'Iniziamo a parlarne',
  transfer: {
    'progetto-musicale': ['idea', 'materials'], vinile: ['materials'], studi: ['idea', 'materials'],
    produzione: ['idea', 'materials'], audiovisivo: ['idea'], uscita: ['idea'], evento: ['idea', 'materials']
  },
  steps: [
    {
      id: 'request', title: 'Raccontaci',
      items: [
        {
          id: 'reason', label: 'Da dove partiamo?', type: 'radio', required: true, summary: 'reason',
          options: [
            { value: 'idea', label: "Ho un'idea ma non so da dove iniziare" },
            { value: 'music', label: 'Vorrei realizzare qualcosa in ambito musicale' },
            { value: 'possibilities', label: 'Vorrei capire quali possibilità offre Discografica Romana' },
            { value: 'activity', label: "Ho bisogno di informazioni su un'attività" },
            { value: 'collective', label: 'Vorrei conoscere meglio il collettivo' },
            { value: 'other', label: "Ho un'altra richiesta" }
          ]
        },
        {
          id: 'interests', label: 'Ci sono attività che ti incuriosiscono particolarmente?', type: 'checkbox',
          when: showInterests, help: 'Puoi selezionare più risposte oppure saltare questa domanda.',
          options: interests, summary: 'interests'
        },
        {
          id: 'idea', label: (answers) => ideaLabels[String(answers.reason)] ?? 'Raccontaci la tua idea.',
          type: 'textarea', required: true, summary: 'idea',
          placeholder: 'Non è necessario utilizzare termini tecnici. Raccontaci liberamente quello che hai in mente.'
        },
        { id: 'materials', label: 'Eventuali riferimenti o materiali', type: 'url', placeholder: 'https://', summary: 'idea' }
      ]
    },
    {
      id: 'profile', title: 'Conosciamoci',
      items: [
        profileFields(false, 'contact'),
        contactFields('contact'),
        {
          id: 'next-step', label: 'Come preferiresti proseguire?', type: 'radio', summary: 'next',
          options: [
            { value: 'email', label: 'Ricevere informazioni via email.' },
            { value: 'meeting', label: 'Organizzare un primo confronto.' },
            { value: 'visit', label: 'Visitare Muziki Factory.' },
            { value: 'none', label: 'Non ho preferenze.' }
          ]
        }
      ]
    }
  ],
  summary: {
    title: 'Rivedi il tuo messaggio', review: 'Rivedi il messaggio', action: 'Invia il tuo messaggio',
    note: 'Un primo contatto per comprendere insieme le possibilità.',
    sections: [
      { id: 'reason', title: 'Motivo del contatto', step: 'request' },
      { id: 'interests', title: 'Interessi', step: 'request' },
      { id: 'idea', title: 'La tua idea', step: 'request' },
      { id: 'contact', title: 'Profilo e recapiti', step: 'profile' },
      { id: 'next', title: 'Prossimo passo', step: 'profile' }
    ]
  }
} satisfies Path;

const paths: Record<ChoiceId, Path> = {
  'progetto-musicale': projectPath,
  orientamento: orientationPath,
  residenza: residencyPath,
  vinile: vinylPath,
  studi: studiosPath,
  produzione: musicProductionPath,
  audiovisivo: audiovisualProductionPath,
  uscita: releasePath,
  evento: eventsPath,
  collaborazione: collaborationPath
};

export function getPath(id: ChoiceId): Path;
export function getPath(id: ChoiceId | undefined): Path | undefined;
export function getPath(id: ChoiceId | undefined) {
  return id === undefined ? undefined : paths[id];
}

export function contactPrefill(params: URLSearchParams): Answers {
  switch (params.get('richiesta')) {
    case 'produzione': {
      const requested = params.getAll('attivita');
      const selected = musicActivities.map(({ value }) => value).filter((value) => requested.includes(value));
      const activities = selected.filter((value) => value !== 'guidance');
      return { 'music-activities': activities.length ? activities : selected };
    }
    case 'audiovisivo': {
      const requested = params.getAll('tipo');
      return { 'content-types': contentTypes.map(({ value }) => value).filter((value) => requested.includes(value)) };
    }
    default:
      return studioPrefill(params);
  }
}

export function suggestedPath(answers: Answers): ChoiceId | undefined {
  const selection = answers.interests;
  if (!showInterests(answers) || !Array.isArray(selection)) return;

  const destinations = new Set(
    interests.filter(({ value }) => selection.includes(value)).map(({ destination }) => destination)
  );
  return destinations.size > 1 ? 'progetto-musicale' : destinations.values().next().value;
}
