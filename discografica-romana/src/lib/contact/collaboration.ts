import { contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import { isAnswered } from './form';
import type { Answers, Path } from './types';

const yesNo = options(['yes', 'Sì'], ['no', 'No']);
const proposalStatus = [...yesNo, { value: 'developing', label: 'In fase di sviluppo' }];
const ideaStatus = options(['yes', 'Sì'], ['ideas', 'Ho alcune idee'], ['no', 'No']);
const type = (...values: string[]) => whenSelected('collaboration-type', ...values);
const organizationalProfile = whenSelected('profile', 'label', 'management', 'brand', 'organizer', 'association');
const skills = [
  { id: 'music', label: 'Musica e ricerca artistica', options: options(
    ['musician', 'Musicista'], ['singer', 'Cantante o interprete'], ['composer', 'Compositore'], ['arranger', 'Arrangiatore'],
    ['producer', 'Producer'], ['dj', 'DJ'], ['sound-designer', 'Sound designer']) },
  { id: 'audio', label: 'Audio e produzione tecnica', options: options(
    ['sound-engineer', 'Sound engineer'], ['mix-engineer', 'Mix engineer'], ['mastering-engineer', 'Mastering engineer'],
    ['audio-tech', 'Tecnico audio'], ['lighting-tech', 'Tecnico luci'], ['studio-tech', 'Tecnico di studio']) },
  { id: 'visual', label: 'Immagine e comunicazione', options: options(
    ['photographer', 'Fotografo'], ['filmmaker', 'Filmmaker'], ['designer', 'Grafico'], ['art-director', 'Art director'],
    ['web-designer', 'Web designer'], ['creator', 'Content creator'], ['press', 'Comunicazione e ufficio stampa']) },
  { id: 'industry', label: 'Organizzazione e industria musicale', options: options(
    ['label', 'Etichetta discografica'], ['management', 'Management'], ['booking', 'Booking'], ['distribution', 'Distribuzione'],
    ['event-production', 'Produzione eventi'], ['studio', 'Studio di registrazione'], ['supplier', 'Fornitore di servizi']) },
  { id: 'culture', label: 'Cultura e formazione', options: options(
    ['teacher', 'Docente o formatore'], ['association', 'Associazione culturale'], ['institution', 'Ente o istituzione'],
    ['artistic-direction', 'Direzione artistica'], ['cultural-projects', 'Progettazione culturale'], ['research', 'Ricerca']) }
];

const collaborationTypes = [
  { value: 'artistic', label: 'Collaborazione artistica', description: 'Incontrare altri artisti, sviluppare idee e condividere percorsi creativi.',
    question: 'Quale tipo di collaborazione artistica immagini?' },
  { value: 'professional', label: 'Collaborazione professionale', description: 'Mettere a disposizione competenze tecniche, produttive o creative.',
    question: 'Quali competenze vorresti mettere a disposizione?' },
  { value: 'partnership', label: 'Partnership tra realtà', description: 'Mettere in relazione organizzazioni, spazi, risorse e attività.',
    question: 'Quale partnership vorresti proporci?' },
  { value: 'culture', label: 'Collaborazione culturale e formativa', description: 'Sviluppare iniziative, incontri, formazione o progetti culturali.',
    question: 'Quale iniziativa vorresti sviluppare?' },
  { value: 'editorial', label: 'Collaborazione editoriale', description: 'Contribuire al Magazine attraverso contenuti, racconti e approfondimenti.',
    question: 'Quali contenuti vorresti proporre?' },
  { value: 'collective', label: 'Conoscere il collettivo', description: 'Entrare in contatto senza avere ancora una proposta specifica.',
    question: 'Che cosa ti ha avvicinato a Discografica Romana?' }
] as const;

export const collaborationPath = {
  id: 'collaborazione',
  kicker: 'IL COLLETTIVO',
  title: 'Le idee crescono quando si incontrano.',
  intro: "Discografica Romana nasce dall'incontro tra persone, linguaggi e competenze differenti. Se condividi la nostra visione o hai un progetto da proporci, raccontaci chi sei e come potremmo lavorare insieme.",
  access: 'Presentati',
  tags: ['Arte', 'Competenze', 'Ricerca', 'Cultura', 'Collaborazione'],
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [
      profileFields(true, 'profile'),
      { id: 'skills', label: 'Di cosa ti occupi?', type: 'checkbox', required: true,
        help: 'Puoi selezionare più ambiti professionali.', summary: 'skills',
        categories: skills.map(({ id, label, options }) => ({ id, label, values: options.map(({ value }) => value) })),
        options: [...skills.flatMap(({ options }) => options), { value: 'other', label: 'Altro ambito' }] },
      { id: 'other-skill', label: 'Descrivi il tuo ambito di attività', type: 'text', required: true,
        when: whenIncludes('skills', 'other'), summary: 'skills' },
      { id: 'collaboration-location', label: 'Dove svolgi principalmente la tua attività?', type: 'text', summary: 'profile', help: 'Città e paese' },
      { id: 'presentation', label: 'Raccontaci chi sei', type: 'textarea', required: true, summary: 'profile',
        help: 'Presentaci il tuo percorso, le tue competenze e gli ambiti in cui ti piace lavorare.' }
    ] },
    { id: 'collaboration', title: 'La collaborazione', short: 'Collaborazione', items: [
      { id: 'collaboration-type', label: 'Come potremmo lavorare insieme?', type: 'radio', required: true,
        summary: 'collaboration', options: collaborationTypes },
      ...collaborationTypes.map(({ value, question }) => ({
        id: 'collaboration-description-' + value, label: question, type: 'textarea' as const, required: true,
        when: type(value), summary: 'collaboration', placeholder: 'Raccontaci la tua idea'
      })),
      { id: 'artistic', when: type('artistic'), fields: [
        { id: 'artistic-interests', label: 'Quali attività ti interessano?', type: 'checkbox', summary: 'collaboration',
          options: options(['writing', 'Scrittura condivisa'], ['music', 'Produzione musicale'], ['experimentation', 'Sperimentazione'],
            ['live', 'Performance live'], ['research', 'Ricerca sonora'], ['other', 'Altro']) },
        { id: 'artistic-project', label: 'Hai già un progetto da proporre?', type: 'radio', summary: 'collaboration', options: ideaStatus },
        { id: 'artistic-research', label: 'Come descriveresti la tua ricerca artistica?', type: 'textarea', summary: 'collaboration' },
        { id: 'artistic-collaborators', label: 'Con quali figure vorresti collaborare?', type: 'text', summary: 'collaboration' },
        { id: 'artistic-work', label: 'Link a lavori o progetti precedenti', type: 'url', summary: 'portfolio' }
      ] },
      { id: 'professional', when: type('professional'), fields: [
        { id: 'current-work', label: 'Come lavori attualmente?', type: 'radio', summary: 'work',
          options: options(['freelance', 'Freelance'], ['studio', 'Studio professionale'], ['company', 'Azienda'], ['collective', 'Collettivo'], ['other', 'Altro']) },
        { id: 'work-frequency', label: 'Come immagini la collaborazione?', type: 'radio', summary: 'work',
          options: options(['projects', 'Su singoli progetti'], ['ongoing', 'Continuativa'], ['both', 'Entrambe'], ['assess', 'Da valutare']) },
        { id: 'work-format', label: 'In quale modalità puoi lavorare?', type: 'radio', summary: 'work',
          options: options(['onsite', 'In presenza'], ['remote', 'Da remoto'], ['both', 'Entrambe']) },
        { id: 'own-resources', label: 'Disponi di spazi o strumentazione propria?', type: 'radio', summary: 'work',
          options: [...yesNo, { value: 'irrelevant', label: 'Non pertinente' }] },
        { id: 'work-resources', label: 'Descrizione delle eventuali risorse', type: 'textarea', summary: 'work',
          when: whenSelected('own-resources', 'yes') }
      ] },
      { id: 'partnership', when: type('partnership'), fields: [
        { id: 'partner-type', label: 'Che tipo di realtà rappresenti?', type: 'radio', summary: 'collaboration',
          options: options(['studio', 'Studio'], ['label', 'Etichetta'], ['agency', 'Agenzia'], ['company', 'Azienda'], ['venue', 'Venue'],
            ['supplier', 'Fornitore'], ['collective', 'Collettivo'], ['other', 'Altro']) },
        { id: 'partner-activity', label: 'Di cosa si occupa la tua organizzazione?', type: 'textarea', summary: 'collaboration',
          when: (answers: Answers) => !organizationalProfile(answers) },
        { id: 'partner-resources', label: 'Quali risorse o competenze vorresti condividere?', type: 'textarea', summary: 'work' },
        { id: 'partner-opportunities', label: 'Quali possibilità di collaborazione immagini?', type: 'checkbox', summary: 'collaboration',
          options: options(['projects', 'Progetti condivisi'], ['services', 'Integrazione di servizi'], ['spaces', 'Condivisione di spazi'],
            ['events', 'Eventi'], ['distribution', 'Distribuzione'], ['other', 'Altro']) },
        { id: 'partnership-proposal', label: 'Hai già una proposta concreta?', type: 'radio', summary: 'collaboration', options: proposalStatus }
      ] },
      { id: 'culture', when: type('culture'), fields: [
        { id: 'cultural-interests', label: 'Qual è il tuo ambito di interesse?', type: 'checkbox', summary: 'collaboration',
          options: options(['training', 'Formazione'], ['research', 'Ricerca'], ['projects', 'Progettazione culturale'],
            ['territory', 'Territorio'], ['inclusion', 'Inclusione'], ['experimentation', 'Sperimentazione'], ['other', 'Altro']) },
        { id: 'cultural-activities', label: 'Quali attività vorresti sviluppare?', type: 'checkbox', summary: 'collaboration',
          options: options(['workshop', 'Workshop'], ['masterclass', 'Masterclass'], ['labs', 'Laboratori'], ['meetings', 'Incontri'],
            ['projects', 'Progetti culturali'], ['other', 'Altro']) },
        { id: 'cultural-audience', label: 'A quale pubblico si rivolgerebbero?', type: 'text', summary: 'collaboration' },
        { id: 'organization-represented', label: "Rappresenti un ente o un'organizzazione?", type: 'radio', summary: 'collaboration',
          options: yesNo, when: (answers: Answers) => !organizationalProfile(answers) },
        { id: 'cultural-proposal', label: "Hai già un'iniziativa in mente?", type: 'radio', summary: 'collaboration', options: proposalStatus }
      ] },
      { id: 'editorial', when: type('editorial'), fields: [
        { id: 'editorial-content', label: 'Quali contenuti vorresti proporre?', type: 'checkbox', summary: 'collaboration',
          options: options(['articles', 'Articoli'], ['interviews', 'Interviste'], ['photography', 'Fotografia'],
            ['technical', 'Approfondimenti tecnici'], ['video', 'Video'], ['reportage', 'Reportage']) },
        { id: 'editorial-topics', label: 'Quali argomenti ti interessano?', type: 'checkbox', summary: 'collaboration',
          options: options(['music', 'Musica'], ['production', 'Produzione'], ['gear', 'Gear'], ['artists', 'Artisti'],
            ['culture', 'Cultura'], ['rome', 'Scena romana'], ['other', 'Altro']) },
        { id: 'editorial-proposal', label: 'Hai già un contributo da proporre?', type: 'radio', summary: 'collaboration',
          options: [...yesNo, { value: 'ideas', label: 'Ho alcune idee' }] },
        { id: 'editorial-history', label: 'Hai già pubblicato contenuti simili?', type: 'radio', summary: 'collaboration', options: yesNo },
        { id: 'editorial-work', label: 'Link a contenuti precedenti', type: 'url', summary: 'portfolio' }
      ] },
      { id: 'collective-interests', label: 'Quali aspetti della nostra realtà vorresti approfondire?', type: 'textarea',
        when: type('collective'), summary: 'collaboration' }
    ] },
    { id: 'contact', title: 'Portfolio e contatti', short: 'Contatti', items: [
      { id: 'portfolio', title: 'Facci vedere cosa fai.',
        intro: 'Se vuoi, condividi alcuni riferimenti che ci aiutino a conoscere meglio il tuo lavoro.', fields: [
          { id: 'portfolio-site', label: 'Sito web o portfolio', type: 'url', summary: 'portfolio' },
          { id: 'portfolio-social', label: 'Profilo Instagram o altro social', type: 'url', summary: 'portfolio' },
          { id: 'portfolio-work', label: 'Link a lavori musicali o audiovisivi', type: 'url', summary: 'portfolio',
            when: (answers: Answers) => !(type('artistic')(answers) && isAnswered(answers['artistic-work']))
              && !(type('editorial')(answers) && isAnswered(answers['editorial-work'])) },
          { id: 'portfolio-experience', label: 'Progetti, esperienze o collaborazioni significative', type: 'textarea', summary: 'portfolio' },
          { id: 'portfolio-references', label: 'Altri riferimenti', type: 'urls', summary: 'portfolio' }
        ] },
      { ...contactFields('contact'), title: 'Restiamo in contatto.' }
    ] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Invia la tua presentazione',
    note: 'La tua presentazione sarà un punto di partenza per valutare possibili collaborazioni.',
    sections: [
      { id: 'profile', title: 'Profilo e presentazione', step: 'profile' },
      { id: 'skills', title: 'Competenze', step: 'profile' },
      { id: 'collaboration', title: 'Collaborazione e interessi', step: 'collaboration' },
      { id: 'work', title: 'Modalità di lavoro e risorse', step: 'collaboration' },
      { id: 'portfolio', title: 'Portfolio', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
