import { isAnswered, unknownValue } from './form';
import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Field, FieldGroup, Path } from './types';
import { musicStudios } from '$lib/productions/studios';

export const musicStudioPreference = 'music-studio-preference';
export const musicStudioPreferenceOptions = [
  ...musicStudios.map(({ id, title }) => ({ value: id, label: title })),
  { value: 'discuss', label: 'Vorrei valutare insieme le alternative' }
];

export const musicActivities = [
  { value: 'writing', label: 'Scrittura e preproduzione', description: 'Sviluppo delle idee, arrangiamenti e preparazione delle sessioni.' },
  { value: 'production', label: 'Produzione musicale', description: 'Definizione del suono e costruzione della produzione.' },
  { value: 'recording', label: 'Registrazione', description: 'Sessioni in studio per strumenti e voci.' },
  { value: 'editing', label: 'Editing audio', description: 'Preparazione e rifinitura delle registrazioni.' },
  { value: 'mix', label: 'Mix', description: 'Equilibrio, trattamento e caratterizzazione sonora.' },
  { value: 'mastering', label: 'Mastering', description: 'Finalizzazione del materiale per i supporti di destinazione.' },
  { value: 'guidance', label: 'Non so ancora di quali interventi ho bisogno' }
] as const;

const yesNo = options(['yes', 'Sì'], ['no', 'No']);
const readiness = options(['yes', 'Sì'], ['partial', 'Parzialmente'], ['no', 'No']);
const assessment = [...yesNo, { value: 'assess', label: 'Da valutare' }];
const supportDestinations = options(['digital', 'Distribuzione digitale e streaming'], ['vinyl', 'Vinile'],
  ['cd', 'CD'], ['audiovisual', 'Audiovisivo']);
const hasMix = whenIncludes('music-activities', 'mix');

function activityBlock(activity: Exclude<(typeof musicActivities)[number]['value'], 'guidance'>, fields: Field[]): FieldGroup {
  const scope = activity + '-scope';
  return {
    id: activity,
    title: musicActivities.find(({ value }) => value === activity)?.label,
    when: whenIncludes('music-activities', activity),
    summarize: true,
    fields: [
      { id: scope, label: 'Quali brani riguarda questo intervento?', type: 'radio', summary: 'activities',
        options: options(['all', 'Tutti i brani'], ['part', 'Solo parte del repertorio']) },
      { id: activity + '-track-count', label: 'Numero di brani per questo intervento', type: 'number', numeric: 'integer',
        required: true, maximumFrom: 'track-count', allowUnknown: whenSelected('track-count', unknownValue),
        when: whenSelected(scope, 'part'), summary: 'activities' },
      ...fields
    ]
  };
}

const activityBlocks = [
  activityBlock('writing', [
    { id: 'writing-material', label: 'Da quale materiale partiamo?', type: 'checkbox', summary: 'activities',
      options: options(['ideas', 'Idee'], ['lyrics', 'Testi'], ['drafts', 'Bozze'], ['demos', 'Demo'], ['songs', 'Brani già scritti'], ['other', 'Altro']) },
    { id: 'writing-support', label: 'Di quale supporto hai bisogno?', type: 'checkbox', required: true, summary: 'activities',
      options: options(['music', 'Scrittura musicale'], ['lyrics', 'Testi'], ['arrangement', 'Arrangiamento'],
        ['harmonization', 'Armonizzazione'], ['orchestration', 'Orchestrazione'], ['repertoire', 'Sviluppo del repertorio'], ['unknown', 'Da definire']) },
    { id: 'writing-lineup', label: 'Hai già una formazione o una strumentazione definita?', type: 'radio', options: readiness, summary: 'resources' },
    { id: 'other-musicians', label: 'Hai bisogno di coinvolgere altri musicisti?', type: 'radio', options: assessment, summary: 'resources' },
    { id: 'writing-needs', label: 'Hai esigenze particolari?', type: 'textarea', summary: 'activities' }
  ]),
  activityBlock('production', [
    { id: 'production-type', label: 'Che tipo di produzione stai cercando?', type: 'radio', required: true, summary: 'activities',
      options: options(['demo', 'Produzione di un brano a partire da una demo'], ['start', 'Costruzione di una produzione da zero'],
        ['electronic', 'Produzione elettronica o beatmaking'], ['instruments', 'Produzione con strumenti acustici ed elettrici'],
        ['sound-design', 'Sound design e sperimentazione sonora'], ['revision', 'Completamento o revisione di una produzione esistente'], ['unknown', 'Da definire insieme']) },
    { id: 'producer', label: 'Hai già un producer di riferimento?', type: 'radio', summary: 'resources',
      options: options(['own', 'Sì, fa parte del progetto'], ['network', 'No, vorrei lavorare con un producer della rete'],
        ['collaborate', 'Vorrei valutare una collaborazione'], ['unknown', 'Non ho ancora deciso']) },
    { id: 'production-exploration', label: 'Quali strumenti, sonorità o tecniche vorresti esplorare?', type: 'textarea', summary: 'activities' }
  ]),
  activityBlock('recording', [
    { id: 'recording-instruments', label: 'Che cosa devi registrare?', type: 'checkbox', required: true, summary: 'activities',
      options: options(['vocals', 'Voce'], ['drums', 'Batteria e percussioni'], ['bass', 'Basso'], ['guitars', 'Chitarre'],
        ['keys', 'Pianoforte e tastiere'], ['electronic', 'Synth e strumenti elettronici'], ['strings', 'Archi'], ['winds', 'Fiati'],
        ['band', 'Ensemble o band completa'], ['other', 'Altro'], ['unknown', 'Da definire']) },
    { id: 'other-instruments', label: 'Specifica gli strumenti', type: 'text', required: true,
      when: whenIncludes('recording-instruments', 'other'), summary: 'activities' },
    { id: 'recording-mode', label: 'Come vorresti registrare?', type: 'radio', required: true, summary: 'activities',
      options: options(['live', 'In presa diretta'], ['separate', 'Uno strumento alla volta'],
        ['combined', 'Combinando le due modalità'], ['advice', 'Ho bisogno di un consiglio']) },
    { id: 'engineer', label: 'Hai già un sound engineer?', type: 'radio', summary: 'resources',
      options: options(['own', 'Sì, porterò il mio tecnico'], ['network', 'Vorrei coinvolgere un tecnico della rete DR'], ['unknown', 'Da definire']) },
    { id: 'recording-gear', label: 'Strumentazione', type: 'radio', summary: 'resources',
      options: options(['own', 'Porterò la mia strumentazione'], ['studio', 'Vorrei utilizzare quella degli studi'],
        ['both', 'Entrambe'], ['unknown', 'Da definire']) },
    { id: 'desired-gear', label: 'Strumentazione desiderata', type: 'textarea', when: whenSelected('recording-gear', 'studio', 'both'), summary: 'resources' },
    { id: 'recording-musicians', label: 'Numero indicativo di musicisti', type: 'number', numeric: 'integer', summary: 'resources' },
    { id: 'recording-needs', label: 'Altre esigenze tecniche', type: 'textarea', summary: 'resources' }
  ]),
  activityBlock('editing', [
    { id: 'editing-work', label: 'Quali interventi richiedi?', type: 'checkbox', required: true, exclusive: 'assess', summary: 'activities',
      options: options(['comping', 'Comping e selezione delle take'], ['rhythm', 'Editing ritmico'], ['pitch', "Correzione dell'intonazione"],
        ['cleanup', 'Pulizia delle registrazioni'], ['mix-preparation', 'Preparazione delle tracce per il mix'],
        ['other', 'Altro'], ['assess', 'Ho bisogno di una valutazione']) },
    { id: 'other-editing', label: 'Specifica gli altri interventi', type: 'text', when: whenIncludes('editing-work', 'other'), summary: 'activities' },
    { id: 'separate-recordings', label: 'Hai già le registrazioni separate?', type: 'radio', summary: 'activities',
      options: [...readiness, { value: 'check', label: 'Da verificare' }] },
    { id: 'recordings-link', label: 'Link alle registrazioni', type: 'url', summary: 'activities',
      when: (answers) => !isAnswered(answers.materials) && whenSelected('separate-recordings', 'yes', 'partial')(answers) }
  ]),
  activityBlock('mix', [
    { id: 'recordings-complete', label: 'Hai già completato le registrazioni?', type: 'radio', required: true, options: readiness, summary: 'activities' },
    { id: 'mix-organization', label: 'Come sono organizzati i materiali?', type: 'radio', summary: 'activities',
      options: options(['tracks', 'Tracce separate'], ['stems', 'Stem'], ['session', 'Sessione DAW'], ['check', 'Da verificare']) },
    { id: 'rough-mix', label: 'Hai già realizzato un rough mix?', type: 'radio', options: yesNo, summary: 'activities' },
    { id: 'mix-references', label: 'Hai riferimenti sonori per il mix?', type: 'textarea', summary: 'activities' },
    { id: 'mix-reference-link', label: 'Link ai riferimenti sonori per il mix', type: 'url', summary: 'activities' },
    { id: 'mix-needs', label: 'Hai esigenze particolari?', type: 'textarea', summary: 'activities' }
  ]),
  activityBlock('mastering', [
    { id: 'master-destination', label: 'Qual è la destinazione del materiale?', type: 'radio', required: true, summary: 'destination',
      options: [...supportDestinations, ...options(['multiple', 'Più supporti differenti'], ['other', 'Altro / da definire'])] },
    { id: 'master-supports', label: 'Su quali supporti?', type: 'checkbox', required: true,
      when: whenSelected('master-destination', 'multiple'), summary: 'destination',
      options: [...supportDestinations, { value: 'other', label: 'Altro' }] },
    { id: 'other-master-support', label: 'Specifica il supporto', type: 'text', summary: 'destination',
      when: (answers) => answers['master-destination'] === 'multiple' && whenIncludes('master-supports', 'other')(answers) },
    { id: 'mix-final', label: 'I mix sono definitivi?', type: 'radio', required: (answers) => !hasMix(answers), summary: 'activities',
      options: [...yesNo, { value: 'check', label: 'Da verificare' }] },
    { id: 'master-material', label: 'Quale materiale hai a disposizione?', type: 'radio', summary: 'activities',
      options: options(['stereo', 'Mix stereo'], ['stems', 'Stem'], ['check', 'Da verificare']) },
    { id: 'master-versions', label: 'Hai bisogno di versioni differenti?', type: 'radio', options: assessment, summary: 'activities' },
    { id: 'master-references', label: 'Hai indicazioni o riferimenti tecnici?', type: 'textarea', summary: 'activities' }
  ])
];

export const musicProductionPath = {
  id: 'produzione',
  kicker: 'PRODUZIONE MUSICALE',
  title: 'Dai forma al tuo suono.',
  intro: "Dalla prima idea all'ultima frequenza. Mettiamo in relazione spazi, strumenti e competenze per accompagnare la tua musica nelle diverse fasi della produzione.",
  access: 'Raccontaci il tuo progetto',
  tags: ['Arrangiamento', 'Produzione', 'Recording', 'Mix', 'Mastering'],
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [
      profileFields(true, 'profile'),
      { id: musicStudioPreference, label: 'Hai una preferenza sullo studio?', type: 'radio',
        help: 'La preferenza ci aiuta a orientare il confronto. Lo studio e le modalità di lavoro saranno concordati insieme.',
        options: musicStudioPreferenceOptions, summary: 'studio-preference' },
      { id: 'music-client', label: 'Per quale progetto stai richiedendo una produzione?', type: 'radio', required: true, summary: 'profile',
        options: options(['artist', 'Per un mio progetto artistico'], ['band', 'Per la mia band o il mio collettivo'],
          ['represented', 'Per un artista che rappresento'], ['commission', 'Per una produzione su commissione'],
          ['personal', 'Per un progetto personale o amatoriale'], ['other', 'Altro']) }
    ] },
    { id: 'project', title: 'Il progetto musicale', short: 'Progetto', items: [
      { id: 'project-name', label: 'Nome del progetto', type: 'text', summary: 'project' },
      { id: 'music-project-type', label: 'Che cosa stai realizzando?', type: 'radio', required: true, summary: 'project',
        options: options(['single', 'Singolo'], ['ep', 'EP'], ['album', 'Album'], ['cover', 'Cover o reinterpretazione'],
          ['instrumental', 'Beat o produzione strumentale'], ['soundtrack', 'Colonna sonora'],
          ['audiovisual', 'Musica per contenuti audiovisivi o pubblicitari'], ['experimental', 'Progetto sperimentale'], ['unknown', 'Altro / da definire']) },
      { id: 'track-count', label: 'Quanti brani sono coinvolti?', type: 'number', numeric: 'integer', required: true, allowUnknown: true, summary: 'project' },
      { id: 'music-stage', label: 'A che punto sei con il progetto?', type: 'radio', required: true, summary: 'project',
        options: options(['idea', "Ho un'idea musicale da sviluppare"], ['written', 'Ho già scritto i brani'], ['demos', 'Ho realizzato delle demo'],
          ['arranged', 'Ho completato gli arrangiamenti'], ['recording', 'Ho già delle registrazioni da completare'],
          ['recorded', 'Ho completato le registrazioni'], ['mixed', 'Ho già dei mix da finalizzare'], ['assessment', 'Ho bisogno di una valutazione del materiale']) },
      { id: 'music-description', label: 'Come descriveresti la tua musica?', type: 'text', summary: 'project' },
      { id: 'music-references', label: 'Quali sono i tuoi riferimenti artistici e sonori?', type: 'text', summary: 'project' },
      { id: 'idea', label: 'Raccontaci il tuo progetto', type: 'textarea', required: true, summary: 'project',
        help: 'Descrivi la tua idea, il suono che vorresti ottenere e gli aspetti sui quali senti di avere bisogno di supporto.' },
      { id: 'materials', label: 'Link a demo, registrazioni o riferimenti', type: 'url', summary: 'project' }
    ] },
    { id: 'production', title: 'La produzione', short: 'Produzione',
      preview: { choice: 'music-activities', note: 'Gli approfondimenti compariranno in base agli interventi che selezionerai.' },
      items: [
      { id: 'music-activities', label: 'Su quali aspetti vuoi lavorare?', type: 'checkbox', required: true,
        help: 'Seleziona uno o più interventi.', options: musicActivities, exclusive: 'guidance', summary: 'activities' },
      ...activityBlocks
    ] },
    { id: 'contact', title: 'Tempistiche e contatti', short: 'Contatti', items: [
      { id: 'start-period', label: 'Periodo desiderato per iniziare', type: 'text', summary: 'timing' },
      { id: 'delivery-date', label: 'Eventuale scadenza di consegna', type: 'date', summary: 'timing' },
      { id: 'release-date', label: 'Eventuale data di pubblicazione', type: 'date', summary: 'timing' },
      budgetFields('timing'),
      contactFields('contact')
    ] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Richiedi una proposta di produzione',
    note: 'Le attività, le tempistiche e i costi saranno definiti attraverso un confronto con il nostro team.',
    sections: [
      { id: 'profile', title: 'Profilo', step: 'profile' },
      { id: 'studio-preference', title: 'Preferenza sullo studio', step: 'profile' },
      { id: 'project', title: 'Progetto', step: 'project' },
      { id: 'activities', title: 'Interventi richiesti', step: 'production' },
      { id: 'resources', title: 'Figure professionali e risorse', step: 'production' },
      { id: 'destination', title: 'Destinazione', step: 'production' },
      { id: 'timing', title: 'Tempistiche e budget', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
