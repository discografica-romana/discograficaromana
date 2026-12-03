import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Answers, FieldGroup, Path } from './types';

const yesNo = options(['yes', 'Sì'], ['no', 'No']);
const verify = [...yesNo, { value: 'verify', label: 'Da verificare' }];
const readiness = options(['yes', 'Sì'], ['partial', 'Parzialmente'], ['no', 'No']);
const nature = (...values: string[]) => whenSelected('release-nature', ...values);
const hasSupport = (...values: string[]) => whenIncludes('release-support', ...values);
const catalog = nature('catalog');
const release = nature('new', 'edition');
const prepare = nature('new', 'edition', 'plan');
const digital = hasSupport('digital');
const distributionDetails = (answers: Answers) =>
  !hasSupport('guidance')(answers) && (catalog(answers) || (digital(answers) && answers['distribution-goal'] === 'change'));
const timingOptions = options(['date', 'Ho già stabilito una data'], ['period', 'Ho un periodo indicativo'],
  ['discuss', 'Vorrei definire il calendario insieme']);
const releaseDate = whenSelected('release-timing', 'date');
const announced = (answers: Answers) => answers['announced-date'] === 'yes';

const distributorFields: FieldGroup['fields'] = [
  { id: 'existing-distributor', label: (answers) => catalog(answers) ? 'Hai attualmente un distributore?' : 'Hai già un distributore?',
    type: 'radio', summary: 'distribution', options: verify },
  { id: 'distributor-name', label: 'Quale distributore utilizzi?', type: 'text', summary: 'distribution', when: whenSelected('existing-distributor', 'yes') }
];

export const releasePath = {
  id: 'uscita',
  kicker: 'DISTRIBUZIONE E PUBBLICAZIONE',
  title: 'Porta la tua musica fuori dallo studio.',
  intro: "Ogni uscita è l'inizio di un nuovo percorso. Dalla preparazione dei materiali alla pubblicazione, individuiamo insieme le risorse e le competenze necessarie per portare la tua musica al pubblico.",
  access: 'Prepara la tua uscita',
  tags: ['Distribuzione', 'Release planning', 'Metadati', 'Identità visiva', 'Promozione'],
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [
      profileFields(true, 'profile', true),
      { id: 'artist-profiles', label: 'Link ai profili artistici esistenti', type: 'url', summary: 'profile' },
      { id: 'release-history', label: 'Hai già pubblicato musica?', type: 'radio', required: true, summary: 'profile',
        options: options(['first', 'No, sarà la mia prima pubblicazione'], ['self', 'Sì, ho già pubblicato autonomamente'],
          ['label', "Sì, attraverso un'etichetta discografica"], ['manage', 'Sì, gestisco le pubblicazioni di altri artisti'], ['other', 'Altro']) }
    ] },
    { id: 'release', title: 'La pubblicazione', short: 'Pubblicazione', items: [
      { id: 'release-nature', label: 'Che cosa vuoi pubblicare?', type: 'radio', required: true, summary: 'release',
        options: [
          { value: 'new', label: 'Una nuova uscita', description: 'Pubblicare materiale musicale inedito.' },
          { value: 'edition', label: 'Una nuova edizione', description: 'Ripubblicare o rielaborare materiale già pubblicato.' },
          { value: 'catalog', label: 'Un catalogo esistente', description: 'Valutare il trasferimento o la gestione di più pubblicazioni.' },
          { value: 'plan', label: 'Un piano di pubblicazioni', description: 'Organizzare diverse uscite nel tempo.' },
          { value: 'guidance', label: 'Ho bisogno di orientamento', description: 'Comprendere quale percorso distributivo sia più adatto.' }
        ] },
      { id: 'release-details', when: release, fields: [
        { id: 'release-format', label: 'Tipologia di pubblicazione', type: 'radio', summary: 'release',
          options: options(['single', 'Singolo'], ['ep', 'EP'], ['album', 'Album'], ['compilation', 'Compilation'], ['other', 'Altro / da definire']) },
        { id: 'release-tracks', label: 'Numero di brani', type: 'number', numeric: 'integer', summary: 'release' },
        { id: 'release-title', label: 'Titolo della pubblicazione', type: 'text', summary: 'release' },
        { id: 'original-release', label: 'Link alla pubblicazione originale', type: 'url', when: nature('edition'), summary: 'release' },
        { id: 'edition-changes', label: "Che cosa cambierà rispetto all'edizione precedente?", type: 'textarea', when: nature('edition'), summary: 'release' }
      ] },
      { id: 'catalog-details', when: catalog, fields: [
        { id: 'catalog-count', label: 'Numero indicativo di pubblicazioni', type: 'number', numeric: 'integer', summary: 'release' },
        { id: 'catalog-link', label: 'Link al catalogo esistente', type: 'url', summary: 'release' },
        ...distributorFields
      ] },
      { id: 'release-plan', when: nature('plan'), fields: [
        { id: 'plan-count', label: 'Quante pubblicazioni stai pianificando?', type: 'number', numeric: 'integer', summary: 'release' },
        { id: 'plan-period', label: 'Su quale periodo vorresti sviluppare il piano?', type: 'text', placeholder: 'Es. nei prossimi sei mesi', summary: 'release' }
      ] },
      { id: 'idea', label: 'Raccontaci che cosa vorresti fare', type: 'textarea', when: nature('guidance'), summary: 'release' },
      { id: 'release-materials', when: prepare, fields: [
        { id: 'available-materials', label: 'Quali materiali hai già a disposizione?', type: 'checkbox', summary: 'materials',
          help: 'Seleziona tutti quelli disponibili.',
          options: options(['masters', 'Master audio definitivi'], ['cover', 'Copertina'], ['credits', 'Titoli e crediti dei brani'],
            ['photos', 'Fotografie promozionali'], ['press', 'Biografia e press kit'], ['social', 'Video e contenuti social'],
            ['codes', 'Codici ISRC o UPC/EAN già assegnati'], ['pending', 'Materiali ancora da preparare']) },
        { id: 'master-status', label: 'Qual è lo stato dei master?', type: 'radio', summary: 'materials',
          options: options(['final', 'Definitivi'], ['finalizing', 'Da finalizzare'], ['production', 'In produzione'], ['verify', 'Da verificare']) },
        { id: 'artwork-status', label: 'Le grafiche sono pronte?', type: 'radio', summary: 'materials',
          options: [...readiness, { value: 'verify', label: 'Da verificare' }] }
      ] },
      { id: 'release-rights', when: nature('new', 'edition', 'catalog', 'plan'), fields: [
        { id: 'repertoire', label: 'Il repertorio è originale?', type: 'radio', summary: 'materials',
          options: options(['original', 'Originale'], ['cover', 'Cover'], ['remix', 'Remix'], ['mixed', 'Repertorio misto'], ['other', 'Altro']) },
        { id: 'rights', label: 'I diritti e le autorizzazioni per la pubblicazione sono stati verificati?', type: 'radio', summary: 'materials',
          options: [...readiness, { value: 'guidance', label: 'Ho bisogno di orientamento' }] }
      ] },
      { id: 'cover-remix-note', when: (answers: Answers) => !nature('guidance')(answers) && whenSelected('repertoire', 'cover', 'remix')(answers),
        fields: [], note: 'Prima della pubblicazione sarà necessario verificare i diritti e le autorizzazioni pertinenti.' }
    ] },
    { id: 'support', title: 'Distribuzione e supporto', short: 'Supporto', items: [
      { id: 'release-support', label: 'Di quale supporto hai bisogno?', type: 'checkbox', required: true, exclusive: 'guidance',
        help: 'Puoi selezionare più risposte.', summary: 'support',
        options: [
          { value: 'digital', label: 'Distribuzione digitale', description: 'Pubblicazione della musica sulle piattaforme digitali.' },
          { value: 'metadata', label: 'Preparazione dei materiali e dei metadati', description: 'Organizzazione di audio, crediti e informazioni della pubblicazione.' },
          { value: 'planning', label: "Pianificazione dell'uscita", description: 'Definizione delle attività e del calendario.' },
          { value: 'identity', label: 'Identità visiva', description: 'Copertina, grafiche e materiali fotografici.' },
          { value: 'promo', label: 'Contenuti promozionali', description: "Video, teaser, reel e altri contenuti per l'uscita." },
          { value: 'communication', label: 'Presentazione e comunicazione', description: 'Preparazione del racconto del progetto e dei materiali stampa.' },
          { value: 'physical', label: 'Produzione e distribuzione fisica', description: "Valutazione di un'edizione in vinile o altri supporti." },
          { value: 'live', label: 'Presentazione dal vivo', description: 'Valutazione di un evento o di una performance dedicata.' },
          { value: 'coordination', label: "Coordinamento complessivo dell'uscita", description: 'Organizzazione delle diverse attività attraverso un unico referente.' },
          { value: 'guidance', label: 'Vorrei capire insieme di cosa ho bisogno' }
        ] },
      { id: 'digital-distribution', when: digital, fields: [
        ...distributorFields.map((field) => ({ ...field, when: (answers: Answers) => !catalog(answers) && (!field.when || field.when(answers)) })),
        { id: 'distribution-goal', label: 'Che cosa stai cercando?', type: 'radio', summary: 'distribution',
          options: options(['new', 'Nuova distribuzione'], ['change', 'Cambio di distributore'], ['current', 'Supporto con la distribuzione attuale']) },
        { id: 'platform-presence', label: 'Hai già profili artista sulle piattaforme?', type: 'radio', summary: 'distribution',
          options: [...yesNo, ...options(['some', 'Soltanto su alcune'], ['unknown', 'Non so'])] },
        { id: 'distribution-needs', label: 'Hai esigenze distributive particolari?', type: 'textarea', summary: 'distribution' }
      ] },
      { id: 'distribution-agreements', when: distributionDetails, fields: [
        { id: 'catalog-codes', label: 'Hai codici identificativi già assegnati?', type: 'radio', summary: 'distribution', options: verify,
          when: (answers: Answers) => !whenIncludes('available-materials', 'codes')(answers) || catalog(answers) },
        { id: 'distribution-agreements-status', label: 'Hai accordi distributivi attivi?', type: 'radio', summary: 'distribution', options: verify },
        { id: 'contract-deadlines', label: 'Eventuali scadenze contrattuali da considerare', type: 'text', summary: 'distribution' }
      ] },
      { id: 'release-planning', title: "Pianificazione dell'uscita / coordinamento complessivo", summarize: true,
        when: hasSupport('planning', 'coordination'), fields: [
          { id: 'planning-needs', label: 'Quali aspetti vorresti organizzare?', type: 'checkbox', summary: 'support',
            options: options(['calendar', 'Calendario delle pubblicazioni'], ['sequence', 'Sequenza di singoli, EP o album'],
              ['materials', 'Preparazione dei materiali'], ['people', 'Coordinamento delle figure professionali'],
              ['promo', 'Pianificazione dei contenuti promozionali'], ['event', 'Presentazione pubblica del progetto'], ['unknown', 'Da definire insieme']) },
          { id: 'planned-activities', label: 'Attività già programmate', type: 'textarea', summary: 'support' }
        ] },
      { id: 'release-visual', title: 'Identità visiva e contenuti', summarize: true, when: hasSupport('identity', 'promo'), fields: [
        { id: 'visual-materials', label: 'Quali materiali ti servono?', type: 'checkbox', summary: 'support',
          options: options(['cover', 'Copertina'], ['photos', 'Fotografie'], ['graphics', 'Grafiche'], ['video', 'Videoclip'], ['teaser', 'Teaser'], ['reel', 'Reel']) },
        { id: 'visual-identity', label: "Hai già un'identità visiva?", type: 'radio', summary: 'support', options: readiness },
        { id: 'release-concept', label: "Hai già un concept per l'uscita?", type: 'radio', summary: 'support',
          options: options(['yes', 'Sì'], ['develop', 'Da sviluppare'], ['no', 'No']) },
        { id: 'creative-references', label: 'Hai riferimenti creativi?', type: 'textarea', summary: 'support' },
        { id: 'creative-link', label: 'Link ai riferimenti creativi', type: 'url', summary: 'support' }
      ] },
      { id: 'release-communication', title: 'Presentazione e comunicazione', summarize: true, when: hasSupport('communication'), fields: [
        { id: 'communication-strategy', label: 'Hai già una strategia di comunicazione?', type: 'radio', summary: 'support', options: readiness },
        { id: 'press-materials', label: 'Di quali materiali hai bisogno?', type: 'checkbox', summary: 'support',
          options: options(['bio', 'Biografia'], ['press', 'Press kit'], ['statement', 'Comunicato'], ['story', "Racconto dell'uscita"], ['social', 'Materiali social']) },
        { id: 'communication-team', label: 'Lavori già con professionisti della comunicazione?', type: 'radio', summary: 'support',
          options: [...yesNo, { value: 'unknown', label: 'Da definire' }] },
        { id: 'communication-goals', label: 'Quali obiettivi vorresti raggiungere?', type: 'textarea', summary: 'support' }
      ] },
      { id: 'release-physical', title: 'Produzione e distribuzione fisica', summarize: true, when: hasSupport('physical'), fields: [
        { id: 'physical-format', label: 'Supporto desiderato', type: 'radio', summary: 'support',
          options: options(['vinyl', 'Vinile'], ['cd', 'CD'], ['other', 'Altro'], ['unknown', 'Da definire']) },
        { id: 'physical-goal', label: 'Che cosa ti serve?', type: 'radio', summary: 'support',
          options: options(['copies', 'Produzione di nuove copie'], ['distribution', 'Distribuzione di copie già disponibili'], ['both', 'Entrambe'], ['unknown', 'Da definire']) },
        { id: 'physical-quantity', label: 'Tiratura indicativa', type: 'number', numeric: 'integer', summary: 'support' }
      ] }
    ] },
    { id: 'contact', title: 'Tempistiche e contatti', short: 'Contatti', items: [
      { id: 'release-calendar', when: (answers) => !catalog(answers), fields: [
        { id: 'release-timing', label: 'Quando vorresti pubblicare?', type: 'radio', summary: 'timing', options: timingOptions },
        { id: 'release-date', label: 'Data di uscita desiderata', type: 'date', required: true,
          when: releaseDate, highlight: announced, summary: 'timing' },
        { id: 'announced-date', label: 'La data è già stata annunciata pubblicamente?', type: 'radio', options: yesNo,
          when: releaseDate, highlight: announced, summary: 'timing' },
        { id: 'release-period', label: 'Periodo desiderato', type: 'text', required: true, when: whenSelected('release-timing', 'period'),
          placeholder: 'Es. primavera 2027', summary: 'timing' }
      ] },
      { id: 'catalog-calendar', when: catalog, fields: [
        { id: 'catalog-timing', label: 'Quando vorresti avviare il trasferimento o la gestione del catalogo?',
          type: 'radio', summary: 'timing', options: timingOptions },
        { id: 'catalog-date', label: 'Data desiderata per il trasferimento o la gestione del catalogo', type: 'date', required: true,
          when: whenSelected('catalog-timing', 'date'), summary: 'timing' },
        { id: 'catalog-period', label: 'Periodo desiderato', type: 'text', required: true, when: whenSelected('catalog-timing', 'period'),
          placeholder: 'Es. primavera 2027', summary: 'timing' }
      ] },
      { id: 'other-release-deadlines', label: 'Hai altre scadenze da rispettare?', type: 'textarea', summary: 'timing',
        placeholder: 'Concerti, presentazioni, campagne o altre attività già programmate.' },
      budgetFields('budget'),
      { ...contactFields('contact'), title: 'Come possiamo contattarti?' }
    ] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Richiedi una proposta per la tua uscita',
    note: 'Valuteremo insieme materiali, modalità di pubblicazione, attività e condizioni.',
    sections: [
      { id: 'profile', title: 'Profilo', step: 'profile' },
      { id: 'release', title: 'Pubblicazione/catalogo', step: 'release' },
      { id: 'materials', title: 'Materiali e diritti', step: 'release' },
      { id: 'distribution', title: 'Distribuzione', step: 'support' },
      { id: 'support', title: 'Supporto richiesto', step: 'support' },
      { id: 'timing', title: 'Calendario', step: 'contact' },
      { id: 'budget', title: 'Budget', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
