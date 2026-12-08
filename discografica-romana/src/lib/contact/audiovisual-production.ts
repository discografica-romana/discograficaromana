import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Answers, Field, FieldGroup, Path } from './types';

export const contentTypes = [
  { value: 'music-video', label: 'Videoclip', description: 'Un racconto visivo costruito attorno a un brano musicale.' },
  { value: 'live-session', label: 'Live session', description: 'Una performance musicale registrata e filmata.' },
  { value: 'shooting', label: 'Shooting fotografico', description: 'Ritratti, fotografie promozionali e immagini editoriali.' },
  { value: 'social', label: 'Contenuti social e promozionali', description: 'Reel, teaser, estratti e contenuti per campagne.' },
  { value: 'documentary', label: 'Documentario e storytelling', description: 'Racconti, interviste, backstage e processi creativi.' },
  { value: 'event', label: 'Documentazione di un evento', description: 'Fotografie e riprese di appuntamenti live o culturali.' },
  { value: 'advertising', label: 'Produzione pubblicitaria', description: 'Contenuti audiovisivi per brand, agenzie e campagne.' },
  { value: 'other', label: 'Altro / da definire', description: "Un'idea da sviluppare attraverso un confronto." }
] as const;

const yesNo = options(['yes', 'Sì'], ['no', 'No']);
const readiness = [...yesNo, { value: 'partial', label: 'Parzialmente' }];
const preparation = [...yesNo, { value: 'preparing', label: 'In preparazione' }];
const has = (...types: (typeof contentTypes)[number]['value'][]) => whenIncludes('content-types', ...types);
const isLive = has('live-session');
const isShoot = has('shooting');
const isClip = has('music-video');
const isEvent = has('event');
const isAdvertising = (answers: Answers) =>
  has('advertising')(answers) || answers.profile === 'brand' || answers['visual-client'] === 'brand';
const hasSeveralTypes = (answers: Answers) => (answers['content-types']?.length ?? 0) > 1;
const liveLocation = isLive;
const shootingLocation = (answers: Answers) => !isLive(answers) && isShoot(answers);
const clipLocation = (answers: Answers) => !isLive(answers) && !isShoot(answers) && isClip(answers);
const eventLocation = (answers: Answers) => isEvent(answers) && !has('music-video', 'live-session', 'shooting')(answers);

function contentBlock(type: Exclude<(typeof contentTypes)[number]['value'], 'other'>, fields: Field[]): FieldGroup {
  return {
    id: type,
    title: contentTypes.find(({ value }) => value === type)?.label,
    when: type === 'advertising' ? isAdvertising : has(type),
    summarize: true,
    fields
  };
}

const productionBlocks = [
  contentBlock('music-video', [
    { id: 'song-availability', label: 'Il brano è già disponibile?', type: 'radio', summary: 'production',
      options: options(['master', 'Master definitivo'], ['mix', 'Mix'], ['demo', 'Demo'], ['production', 'Ancora in produzione']) },
    { id: 'song-title', label: 'Titolo del brano', type: 'text', summary: 'production' },
    { id: 'clip-minutes', label: 'Durata indicativa', help: 'Minuti', type: 'number', numeric: 'minutes', allowUnknown: true, summary: 'production' },
    { id: 'clip-seconds', label: 'Secondi', type: 'number', numeric: 'seconds', when: (answers) => answers['clip-minutes'] !== 'unknown', summary: 'production' },
    { id: 'clip-type', label: 'Che tipo di videoclip immagini?', type: 'radio', summary: 'production',
      options: options(['narrative', 'Narrativo'], ['performance', 'Performance'], ['experimental', 'Sperimentale'],
        ['animation', 'Animazione'], ['hybrid', 'Ibrido'], ['unknown', 'Da definire']) },
    { id: 'clip-cast', label: 'Chi dovrebbe comparire nel video?', type: 'checkbox', exclusive: 'none', summary: 'resources',
      options: options(['artist', 'Artista'], ['band', 'Band'], ['performers', 'Attori o performer'], ['none', 'Nessuna persona'], ['unknown', 'Da definire']) },
    { id: 'song-link', label: 'Link al brano', type: 'url', summary: 'production' }
  ]),
  contentBlock('live-session', [
    { id: 'performance-type', label: 'Che tipo di performance vuoi registrare?', type: 'radio', summary: 'production',
      options: options(['single', 'Un singolo brano'], ['multiple', 'Più brani'], ['set', 'Un set completo'], ['unknown', 'Da definire']) },
    { id: 'performance-tracks', label: 'Numero indicativo di brani', type: 'number', numeric: 'integer',
      when: whenSelected('performance-type', 'multiple'), summary: 'production' },
    { id: 'set-duration', label: 'Durata indicativa del set in minuti', type: 'number', numeric: 'positive',
      when: whenSelected('performance-type', 'set'), summary: 'production' },
    { id: 'lineup', label: 'Formazione e strumenti coinvolti', type: 'textarea', summary: 'resources',
      placeholder: 'Es. batteria, basso, chitarra, synth e voce' },
    { id: 'session-audio', label: "Come vorresti gestire l'audio?", type: 'radio', summary: 'production',
      options: options(['live', 'Registrazione audio e video della performance dal vivo'], ['track', 'Riprese su una traccia audio già disponibile'],
        ['combined', 'Una combinazione delle due modalità'], ['unknown', 'Da definire insieme']) }
  ]),
  contentBlock('shooting', [
    { id: 'photo-types', label: 'Che tipo di fotografie cerchi?', type: 'checkbox', summary: 'production',
      options: options(['portraits', 'Ritratti'], ['group', 'Foto di gruppo'], ['press', 'Press kit'], ['cover', 'Copertina'],
        ['editorial', 'Fotografie editoriali'], ['backstage', 'Backstage'], ['other', 'Altro']) },
    { id: 'photo-count', label: 'Quante immagini finali vorresti ricevere?', type: 'number', numeric: 'integer', allowUnknown: true, summary: 'delivery' },
    { id: 'shooting-support', label: 'Hai bisogno di supporto aggiuntivo?', type: 'checkbox', summary: 'resources',
      options: options(['styling', 'Styling'], ['makeup', 'Make-up'], ['direction', 'Direzione artistica'], ['set', 'Scenografia'], ['assess', 'Da valutare']) },
    { id: 'photo-references', label: 'Hai riferimenti fotografici?', type: 'textarea', summary: 'production' },
    { id: 'photo-reference-link', label: 'Link ai riferimenti fotografici', type: 'url', summary: 'production' }
  ]),
  contentBlock('social', [
    { id: 'social-materials', label: 'Quali contenuti ti servono?', type: 'checkbox', summary: 'delivery',
      options: options(['reels', 'Reel'], ['teasers', 'Teaser'], ['vertical', 'Contenuti verticali'], ['extracts', 'Estratti'],
        ['promo', 'Video promozionali'], ['photos', 'Fotografie']) },
    { id: 'social-platforms', label: 'Dove verranno pubblicati?', type: 'checkbox', summary: 'delivery',
      options: options(['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['web', 'Sito web'], ['other', 'Altre piattaforme']) },
    { id: 'social-count', label: 'Quanti contenuti vorresti realizzare?', type: 'number', numeric: 'integer', allowUnknown: true, summary: 'delivery' },
    { id: 'social-frequency', label: 'È una produzione singola o continuativa?', type: 'radio', summary: 'production',
      options: options(['single', 'Singola'], ['campaign', 'Campagna'], ['periodic', 'Collaborazione periodica']) },
    { id: 'social-existing', label: 'Hai già dei materiali da utilizzare?', type: 'radio', options: readiness, summary: 'production' },
    { id: 'editorial-plan', label: 'Esiste un piano editoriale?', type: 'radio', options: preparation, summary: 'production' }
  ]),
  contentBlock('documentary', [
    { id: 'documentary-story', label: 'Che cosa vorresti raccontare?', type: 'textarea', summary: 'production' },
    { id: 'documentary-content', label: 'Quali contenuti immagini?', type: 'checkbox', summary: 'production',
      options: options(['interviews', 'Interviste'], ['backstage', 'Backstage'], ['making', 'Making of'],
        ['documentation', 'Documentazione artistica'], ['story', 'Racconto di un progetto']) },
    { id: 'documentary-period', label: 'Su quale periodo si sviluppa il racconto?', type: 'radio', summary: 'production',
      options: options(['day', 'Singola giornata'], ['days', 'Più giornate'], ['ongoing', 'Progetto continuativo']) },
    { id: 'documentary-duration', label: 'Durata indicativa del contenuto finale', type: 'text', summary: 'delivery' },
    { id: 'archive', label: "Esistono già materiali d'archivio?", type: 'radio', options: readiness, summary: 'production' }
  ]),
  contentBlock('event', [
    { id: 'event-type', label: 'Tipologia di evento', type: 'radio', summary: 'production',
      options: options(['concert', 'Concerto'], ['festival', 'Festival'], ['showcase', 'Showcase'], ['cultural', 'Evento culturale'],
        ['private', 'Evento privato'], ['other', 'Altro']) },
    { id: 'event-date', label: "Data dell'evento", type: 'date', summary: 'timing' },
    { id: 'event-duration', label: 'Durata indicativa', help: 'Ore', type: 'number', numeric: 'positive', allowUnknown: true, summary: 'production' },
    { id: 'event-coverage', label: 'Che cosa desideri documentare?', type: 'checkbox', summary: 'production',
      options: options(['performance', 'Performance'], ['audience', 'Pubblico'], ['backstage', 'Backstage'],
        ['interviews', 'Interviste'], ['whole', 'Intero evento']) },
    { id: 'event-materials', label: 'Materiali richiesti', type: 'checkbox', summary: 'delivery',
      options: options(['photos', 'Fotografie'], ['recap', 'Recap video'], ['full', 'Riprese integrali'], ['extracts', 'Estratti social']) },
    { id: 'event-restrictions', label: 'Sono previste limitazioni di accesso o ripresa?', type: 'textarea', summary: 'resources' }
  ]),
  contentBlock('advertising', [
    { id: 'campaign', label: 'Brand, prodotto o campagna', type: 'text', summary: 'production' },
    { id: 'communication', label: 'Obiettivo della comunicazione', type: 'textarea', summary: 'production' },
    { id: 'audience', label: 'Pubblico di riferimento', type: 'text', summary: 'production' },
    { id: 'campaign-channels', label: 'Canali di destinazione', type: 'checkbox', summary: 'delivery',
      options: [
        { value: 'social', label: 'Social', when: (answers) => !has('social')(answers)
          || !whenIncludes('social-platforms', 'instagram', 'tiktok', 'youtube')(answers) },
        { value: 'web', label: 'Web', when: (answers) => !has('social')(answers) || !whenIncludes('social-platforms', 'web')(answers) },
        ...options(['advertising', 'Advertising'], ['tv', 'Televisione'], ['events', 'Eventi'], ['other', 'Altro'])
      ] },
    { id: 'brand-guidelines', label: 'Esistono linee guida del brand?', type: 'radio', options: preparation, summary: 'production' },
    { id: 'campaign-materials', label: 'Materiali richiesti', type: 'textarea', summary: 'delivery' },
    { id: 'campaign-use', label: 'Utilizzo previsto dei contenuti', type: 'checkbox', summary: 'delivery',
      options: options(['organic', 'Organico'], ['advertising', 'Pubblicitario'], ['internal', 'Interno'], ['unknown', 'Da definire']) },
    { id: 'campaign-use-terms', label: 'Durata e territorio di utilizzo previsti', type: 'text', summary: 'delivery' }
  ])
];

const productionResources: FieldGroup = {
  id: 'production-resources',
  title: 'Location e risorse',
  when: (answers) => has('music-video', 'live-session', 'shooting', 'documentary', 'event')(answers) || hasSeveralTypes(answers),
  fields: [
    { id: 'participant-count', label: (answers) => isLive(answers) ? 'Numero di musicisti'
      : isShoot(answers) ? 'Quante persone saranno fotografate?' : 'Quante persone saranno coinvolte?',
      type: 'number', numeric: 'integer', allowUnknown: has('shooting', 'documentary'), when: has('live-session', 'shooting', 'documentary'), summary: 'resources' },
    { id: 'session-location', label: 'Dove vorresti realizzare la sessione?', type: 'radio', when: liveLocation, summary: 'resources',
      options: options(['muziki', 'Negli spazi di Muziki Factory'], ['external', 'In una location esterna'], ['assess', 'Vorrei valutare le possibilità']) },
    { id: 'shooting-location', label: 'Dove vorresti realizzare lo shooting?', type: 'radio', when: shootingLocation, summary: 'resources',
      options: options(['studio', 'Studio'], ['external', 'Location esterna'], ['unknown', 'Da individuare']) },
    { id: 'clip-location', label: 'Hai già una location?', type: 'radio', when: clipLocation, summary: 'resources',
      options: [...yesNo, { value: 'together', label: 'Da individuare insieme' }] },
    { id: 'desired-location', label: (answers) => eventLocation(answers) ? "Luogo dell'evento" : 'Location desiderata',
      type: 'text', summary: 'resources', when: (answers) =>
        (liveLocation(answers) && answers['session-location'] === 'external')
        || (shootingLocation(answers) && answers['shooting-location'] === 'external')
        || (clipLocation(answers) && answers['clip-location'] === 'yes')
        || eventLocation(answers) },
    { id: 'production-differences', label: 'Note sulla produzione', type: 'textarea',
      when: hasSeveralTypes, summary: 'resources' }
  ]
};

const profile = profileFields(true, 'profile');
const visualProfile: FieldGroup = {
  ...profile,
  fields: profile.fields.map((field) => field.id === 'represented-artist' ? {
    ...field, label: 'Artista o cliente rappresentato', when: whenSelected('profile', 'label', 'management', 'brand')
  } : field)
};

function hasVisualFormats(answers: Answers) {
  return has('music-video', 'live-session', 'documentary', 'advertising')(answers)
    || (has('social')(answers) && (answers['social-materials']?.length !== 1 || !whenIncludes('social-materials', 'photos')(answers)))
    || (isEvent(answers) && (answers['event-materials']?.length !== 1 || !whenIncludes('event-materials', 'photos')(answers)));
}

export const audiovisualProductionPath = {
  id: 'audiovisivo',
  kicker: 'PRODUZIONE AUDIOVISIVA',
  title: "Dai un'immagine al tuo suono.",
  intro: "Ogni progetto ha qualcosa da raccontare. Costruiamo immagini, contenuti e narrazioni visive attraverso l'incontro tra musica, fotografia e filmmaking.",
  access: 'Raccontaci la tua idea',
  tags: ['Videoclip', 'Fotografia', 'Live session', 'Documentari', 'Content production'],
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [
      visualProfile,
      { id: 'visual-client', label: 'Per chi stai realizzando il contenuto?', type: 'radio', required: true, summary: 'profile',
        options: options(['artist', 'Per il mio progetto artistico'], ['band', 'Per la mia band o il mio collettivo'],
          ['represented', 'Per un artista che rappresento'], ['brand', 'Per un brand o una campagna'],
          ['event', "Per un evento o un'iniziativa culturale"], ['personal', 'Per un progetto personale'], ['other', 'Altro']) },
      { id: 'project-site', label: 'Sito o profilo social del progetto', type: 'url', summary: 'profile' }
    ] },
    { id: 'concept', title: 'Il concept', short: 'Concept', items: [
      { id: 'content-types', label: 'Che cosa vuoi realizzare?', type: 'checkbox', required: true,
        help: 'Puoi selezionare più tipologie di contenuto.', options: contentTypes, summary: 'contents' },
      { id: 'other-content', label: 'Descrivi il contenuto che hai in mente', type: 'textarea',
        when: (answers) => has('other')(answers) && hasSeveralTypes(answers), summary: 'contents' },
      { id: 'visual-goals', label: "Qual è l'obiettivo della produzione?", type: 'checkbox', summary: 'concept',
        options: options(['release', "Accompagnare un'uscita discografica"], ['identity', "Costruire o rafforzare l'identità di un artista"],
          ['social', 'Promuovere un progetto sui social'], ['document', 'Documentare una performance o un processo creativo'],
          ['press', 'Realizzare materiali per stampa e press kit'], ['event', 'Promuovere un evento'], ['ad', 'Realizzare una campagna pubblicitaria'],
          ['experiment', 'Sperimentare un linguaggio visivo'], ['unknown', 'Altro / da definire']) },
      { id: 'concept-state', label: "Hai già un'idea creativa definita?", type: 'radio', required: true, summary: 'concept',
        options: options(['defined', 'Sì, ho già un concept preciso'], ['development', 'Ho delle idee e dei riferimenti da sviluppare'],
          ['together', 'Vorrei costruire il concept insieme a voi']) },
      { id: 'defined-concept', label: 'Descrivi il tuo concept', type: 'textarea', required: true,
        help: "Raccontaci l'idea, il linguaggio visivo e gli elementi già definiti.",
        when: whenSelected('concept-state', 'defined'), summary: 'concept' },
      { id: 'concept-link', label: 'Link a trattamento, storyboard o moodboard', type: 'url',
        when: whenSelected('concept-state', 'defined'), summary: 'concept' },
      { id: 'concept-development', label: 'Quali idee vorresti sviluppare?', type: 'textarea', required: true,
        when: whenSelected('concept-state', 'development'), summary: 'concept' },
      { id: 'visual-references', label: 'Riferimenti visivi', type: 'url', when: whenSelected('concept-state', 'development'), summary: 'concept' },
      { id: 'idea', label: 'Che cosa vorresti comunicare attraverso questo contenuto?', type: 'textarea', required: true,
        when: whenSelected('concept-state', 'together'), summary: 'concept' }
    ] },
    { id: 'production', title: 'La produzione', short: 'Produzione',
      preview: { choice: 'content-types', note: 'Gli approfondimenti compariranno in base alle tipologie di contenuto che selezionerai.' },
      items: [
      ...productionBlocks, productionResources
    ] },
    { id: 'contact', title: 'Consegna e contatti', short: 'Contatti', items: [
      { id: 'visual-formats', label: 'Come vorresti ricevere i tuoi contenuti?', type: 'checkbox', visual: 'ratio',
        help: 'Seleziona i formati di cui pensi di avere bisogno.', when: hasVisualFormats, summary: 'delivery', exclusive: 'advice',
        options: [
          { value: 'horizontal', label: 'Orizzontale 16:9', ratio: 16 / 9 },
          { value: 'vertical', label: 'Verticale 9:16', ratio: 9 / 16 },
          { value: 'square', label: 'Quadrato 1:1', ratio: 1 },
          { value: 'advice', label: 'Vorrei farmi consigliare sui formati' }
        ] },
      { id: 'delivery-timing', label: 'Hai già individuato una scadenza?', type: 'radio', summary: 'timing',
        options: options(['date', 'Sì, ho una data precisa'], ['period', 'Ho un periodo indicativo'], ['unknown', 'Non ho ancora deciso']) },
      { id: 'delivery-date', label: 'Data di consegna desiderata', type: 'date', required: true,
        when: whenSelected('delivery-timing', 'date'), summary: 'timing' },
      { id: 'delivery-period', label: 'Periodo desiderato', type: 'text', required: true,
        when: whenSelected('delivery-timing', 'period'), summary: 'timing' },
      budgetFields('timing'),
      contactFields('contact')
    ] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Richiedi una proposta creativa',
    note: 'Definiremo insieme concept, modalità di produzione, materiali finali e costi.',
    sections: [
      { id: 'profile', title: 'Profilo', step: 'profile' },
      { id: 'contents', title: 'Contenuti richiesti', step: 'concept' },
      { id: 'concept', title: 'Obiettivi e concept', step: 'concept' },
      { id: 'production', title: 'Produzione', step: 'production' },
      { id: 'resources', title: 'Location e risorse', step: 'production' },
      { id: 'delivery', title: 'Consegna', step: 'contact' },
      { id: 'timing', title: 'Tempistiche e budget', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
