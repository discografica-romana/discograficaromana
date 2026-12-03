import { contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import { isAnswered } from './form';
import type { Answers, Path } from './types';

const yesNo = options(['yes', 'Sì'], ['no', 'No']);
const readiness = options(['yes', 'Sì'], ['partial', 'Parzialmente'], ['no', 'No']);
const proposed = [...yesNo, { value: 'unknown', label: 'Da definire' }];
const initiative = (...values: string[]) => whenSelected('event-type', ...values);
const confirmedSpace = whenSelected('event-space', 'confirmed');
const hasSupport = (...values: string[]) => whenIncludes('event-support', ...values);
const resources = options(['audio', 'Impianto audio'], ['lights', 'Luci'], ['stage', 'Palco'], ['backline', 'Backline'],
  ['staff', 'Personale tecnico']);

export const eventsPath = {
  id: 'evento',
  kicker: 'EVENTI E PROGETTI CULTURALI',
  title: 'Creiamo occasioni per incontrarci.',
  intro: 'La musica prende vita attraverso gli incontri. Mettiamo in relazione artisti, professionisti, spazi e idee per sviluppare eventi e progetti culturali.',
  access: 'Progettiamo il tuo evento',
  tags: ['Live', 'Showcase', 'Festival', 'Formazione', 'Progettazione culturale'],
  steps: [
    { id: 'profile', title: 'Conosciamoci', short: 'Profilo', items: [
      profileFields(true, 'profile'),
      { id: 'event-role', label: "Qual è il tuo ruolo nell'iniziativa?", type: 'radio', required: true, summary: 'profile',
        options: options(['author', 'Ideatore del progetto'], ['organizer', 'Organizzatore o produttore'], ['director', 'Direttore artistico'],
          ['artist', 'Artista o performer'], ['client', 'Committente'], ['venue', 'Responsabile di uno spazio o venue'],
          ['partner', 'Partner o sponsor'], ['other', 'Altro']) },
      { id: 'event-profile-link', label: 'Sito web o profilo social', type: 'url', summary: 'profile' },
      { id: 'event-experience', label: 'Hai già organizzato iniziative simili?', type: 'radio', summary: 'profile', options: yesNo }
    ] },
    { id: 'project', title: 'Il progetto', items: [
      { id: 'event-type', label: 'Che cosa vuoi organizzare?', type: 'radio', required: true, summary: 'project',
        options: [
          { value: 'concert', label: 'Concerto o performance live', description: 'Un appuntamento dedicato alla musica dal vivo.' },
          { value: 'showcase', label: 'Showcase o release party', description: 'Presentare un artista, un disco o un nuovo progetto.' },
          { value: 'festival', label: 'Festival o rassegna', description: 'Una programmazione di più artisti o appuntamenti.' },
          { value: 'workshop', label: 'Workshop o masterclass', description: "Un'esperienza formativa e di approfondimento." },
          { value: 'jam', label: 'Jam session o incontro musicale', description: 'Un momento di partecipazione e sperimentazione condivisa.' },
          { value: 'culture', label: 'Progetto culturale', description: "Un'iniziativa artistica, territoriale o multidisciplinare." },
          { value: 'brand', label: 'Evento aziendale o promozionale', description: "Un progetto musicale o culturale per un'organizzazione." },
          { value: 'other', label: 'Altro / da definire', description: 'Un format da sviluppare insieme.' }
        ] },
      { id: 'event-goals', label: "Qual è l'obiettivo dell'iniziativa?", type: 'checkbox', summary: 'project',
        options: options(['artists', 'Presentare uno o più artisti'], ['release', "Promuovere un'uscita discografica"],
          ['network', "Creare un'occasione di incontro e networking"], ['culture', 'Sviluppare un progetto culturale sul territorio'],
          ['training', "Offrire un'esperienza formativa"], ['community', 'Coinvolgere una comunità'],
          ['brand', "Promuovere un brand o un'organizzazione"], ['format', 'Sviluppare un nuovo format'], ['other', 'Altro / da definire']) },
      { id: 'event-stage', label: 'A che punto è il progetto?', type: 'radio', required: true, summary: 'project',
        options: options(['idea', "Ho un'idea da sviluppare"], ['concept', 'Ho già definito il concept'], ['partners', 'Ho individuato alcuni partner'],
          ['logistics', 'Ho già definito data e luogo'], ['planning', "L'evento è in fase di organizzazione"],
          ['scheduled', 'Cerco supporto per un evento già programmato']) },
      { id: 'event-name', label: "Nome dell'iniziativa", type: 'text', summary: 'project' },
      { id: 'idea', label: (answers) => initiative('other')(answers) ? "Descrivi l'iniziativa che hai in mente" : 'Raccontaci il tuo progetto',
        type: 'textarea', required: true, summary: 'project',
        help: "Descrivi l'idea, il contesto in cui nasce e che cosa vorresti realizzare attraverso questa iniziativa." },
      { id: 'event-audience', label: 'A quale pubblico si rivolge?', type: 'text', summary: 'programming' },
      { id: 'event-attendance', label: 'Quante persone prevedi di coinvolgere?', type: 'number', numeric: 'integer', allowUnknown: true, summary: 'programming' },
      { id: 'materials', label: 'Hai già materiali di presentazione?', type: 'url', summary: 'project' }
    ] },
    { id: 'production', title: 'Organizzazione e produzione', short: 'Organizzazione', items: [
      { id: 'event-timing', label: 'Hai già individuato una data?', type: 'radio', summary: 'logistics',
        options: options(['date', 'Sì, ho una data precisa'], ['period', 'Ho un periodo indicativo'],
          ['multiple', 'Sono previsti più appuntamenti'], ['unknown', 'Non ho ancora deciso']) },
      { id: 'event-date', label: "Data dell'evento", type: 'date', required: true, when: whenSelected('event-timing', 'date'), summary: 'logistics' },
      { id: 'event-period', label: 'Periodo indicativo', type: 'text', required: true, when: whenSelected('event-timing', 'period'), summary: 'logistics' },
      { id: 'event-calendar', label: 'Calendario indicativo', type: 'textarea', summary: 'logistics',
        when: (answers) => initiative('festival')(answers) || answers['event-timing'] === 'multiple' },
      { id: 'event-duration', label: "Quanto durerà l'iniziativa?", type: 'radio', summary: 'logistics',
        options: options(['hours', 'Alcune ore'], ['day', 'Una giornata'], ['days', 'Più giornate'],
          ['ongoing', 'Un progetto continuativo'], ['unknown', 'Da definire']) },
      { id: 'event-hours', label: 'Numero indicativo di ore', type: 'number', numeric: 'positive', when: whenSelected('event-duration', 'hours'), summary: 'logistics' },
      { id: 'event-days', label: 'Numero indicativo di giornate', type: 'number', numeric: 'integer', when: whenSelected('event-duration', 'days'), summary: 'logistics' },
      { id: 'event-space', label: 'Hai già individuato uno spazio?', type: 'radio', summary: 'logistics',
        options: options(['confirmed', 'Sì, lo spazio è già confermato'], ['candidate', 'Ho individuato una possibile location'],
          ['muziki', 'Vorrei valutare gli spazi di Muziki Factory'], ['search', 'Ho bisogno di supporto per individuare una location'], ['unknown', 'Da definire']) },
      { id: 'event-location', when: whenSelected('event-space', 'confirmed', 'candidate'), fields: [
        { id: 'event-space-name', label: 'Nome dello spazio', type: 'text', required: confirmedSpace, summary: 'logistics' },
        { id: 'event-space-address', label: 'Città o indirizzo', type: 'text', required: confirmedSpace, summary: 'logistics' },
        { id: 'event-capacity', label: 'Capienza indicativa', type: 'number', numeric: 'integer', summary: 'logistics' },
        { id: 'event-space-link', label: 'Link alla location', type: 'url', summary: 'logistics' }
      ] },
      { id: 'event-access', label: 'Come sarà possibile partecipare?', type: 'radio', summary: 'participation',
        options: options(['free', 'Ingresso gratuito'], ['paid', 'Ingresso a pagamento'], ['registration', 'Partecipazione su registrazione'],
          ['private', 'Evento privato o su invito'], ['unknown', 'Da definire']) },
      { id: 'ticket-price', label: 'Prezzo indicativo del biglietto', type: 'euro', when: whenSelected('event-access', 'paid'), summary: 'participation' },
      { id: 'artistic-programming', title: 'Programmazione artistica', fields: [
        { id: 'event-artists', label: 'Hai già individuato gli artisti o i partecipanti?', type: 'radio', summary: 'programming',
          options: [...readiness, { value: 'irrelevant', label: 'Non pertinente' }] },
        { id: 'artist-count', label: 'Quanti artisti o formazioni saranno coinvolti?', type: 'number', numeric: 'integer',
          allowUnknown: true, when: (answers: Answers) => answers['event-artists'] !== 'irrelevant', summary: 'programming' },
        { id: 'event-activities', label: 'Quali attività sono previste?', type: 'checkbox', summary: 'programming',
          options: options(['live', 'Live'], ['dj', 'DJ set'], ['talk', 'Talk'], ['workshop', 'Workshop'],
            ['jam', 'Jam'], ['visual', 'Performance audiovisive'], ['other', 'Altro']) },
        { id: 'artistic-direction', label: 'Hai già una direzione artistica?', type: 'radio', summary: 'programming', options: readiness },
        { id: 'programming-support', label: 'Hai bisogno di supporto per la programmazione?', type: 'radio', summary: 'programming',
          options: [...yesNo, { value: 'assess', label: 'Da valutare' }] },
        { id: 'participating-artists', label: 'Artisti o professionisti già coinvolti', type: 'textarea', summary: 'programming',
          when: whenSelected('event-artists', 'yes', 'partial') }
      ] },
      { id: 'event-support', label: 'Come possiamo contribuire?', type: 'checkbox', required: true, exclusive: 'guidance',
        help: 'Puoi selezionare più attività.', summary: 'support',
        options: [
          { value: 'design', label: 'Progettazione e sviluppo del format', description: "Definizione dell'identità, degli obiettivi e della struttura dell'iniziativa." },
          { value: 'direction', label: 'Direzione artistica e programmazione', description: 'Sviluppo del programma e individuazione degli artisti.' },
          { value: 'production', label: 'Produzione e coordinamento', description: 'Organizzazione delle attività e delle figure coinvolte.' },
          { value: 'space', label: 'Ricerca e gestione degli spazi', description: 'Valutazione delle location e delle esigenze logistiche.' },
          { value: 'technical', label: 'Produzione tecnica', description: 'Audio, luci, palco, attrezzature e necessità tecniche.' },
          { value: 'visual', label: 'Fotografia e produzione audiovisiva', description: "Documentazione, riprese e contenuti dell'evento." },
          { value: 'communication', label: 'Identità visiva e comunicazione', description: 'Materiali grafici, contenuti e promozione.' },
          { value: 'audience', label: 'Gestione del pubblico', description: 'Registrazioni, accessi e organizzazione della partecipazione.' },
          { value: 'partners', label: 'Sviluppo di partnership', description: 'Valutazione di collaborazioni e possibili sostenitori.' },
          { value: 'guidance', label: 'Vorrei definire il progetto insieme a voi' }
        ] },
      { id: 'tech-production', title: 'Produzione tecnica', summarize: true, when: hasSupport('technical'), fields: [
        { id: 'existing-resources', label: 'Quali risorse sono già disponibili?', type: 'checkbox', exclusive: 'none', summary: 'support',
          options: [...resources, ...options(['none', 'Nessuna'], ['verify', 'Da verificare'])] },
        { id: 'needed-resources', label: 'Di quali risorse hai bisogno?', type: 'checkbox', summary: 'support',
          options: [...resources, { value: 'verify', label: 'Da verificare' }] },
        { id: 'event-technician', label: 'Hai già un responsabile tecnico?', type: 'radio', summary: 'support', options: proposed },
        { id: 'tech-rider', label: 'Hai una scheda tecnica o un rider?', type: 'url', summary: 'support' },
        { id: 'tech-needs', label: 'Ci sono esigenze particolari?', type: 'textarea', summary: 'support' }
      ] },
      { id: 'workshop', title: 'Workshop o masterclass', summarize: true, when: initiative('workshop'), fields: [
        { id: 'workshop-topic', label: 'Quale argomento vorresti approfondire?', type: 'text', summary: 'support' },
        { id: 'workshop-audience', label: "A chi si rivolge l'attività?", type: 'checkbox', summary: 'programming',
          options: options(['beginner', 'Principianti'], ['students', 'Studenti'], ['musicians', 'Musicisti'],
            ['professionals', 'Professionisti'], ['mixed', 'Pubblico misto']) },
        { id: 'workshop-attendance', label: 'Quanti partecipanti prevedi?', type: 'number', numeric: 'integer', allowUnknown: true,
          when: (answers: Answers) => !isAnswered(answers['event-attendance']), summary: 'programming' },
        { id: 'workshop-tutors', label: 'Hai già individuato docenti o tutor?', type: 'radio', summary: 'support', options: readiness },
        { id: 'workshop-format', label: 'Quale modalità immagini?', type: 'radio', summary: 'support',
          options: options(['lesson', 'Lezione'], ['practical', 'Laboratorio pratico'], ['meeting', 'Incontro'], ['multiple', 'Percorso di più appuntamenti']) }
      ] },
      { id: 'culture', title: 'Progetto culturale', summarize: true, when: initiative('culture'), fields: [
        { id: 'culture-purpose', label: 'Qual è la finalità del progetto?', type: 'textarea', summary: 'project' },
        { id: 'culture-partners', label: 'Esistono già enti o partner coinvolti?', type: 'radio', summary: 'support',
          options: [...yesNo, { value: 'developing', label: 'In definizione' }] },
        { id: 'culture-funding', label: 'Il progetto è collegato a un bando o finanziamento?', type: 'radio', summary: 'budget',
          options: [...yesNo, { value: 'considering', label: 'In valutazione' }] },
        { id: 'culture-deadlines', label: 'Esistono scadenze o condizioni da rispettare?', type: 'textarea', summary: 'budget' }
      ] },
      { id: 'event-visual', title: 'Fotografia e produzione audiovisiva', summarize: true, when: hasSupport('visual'), fields: [
        { id: 'event-visual-materials', label: 'Materiali richiesti', type: 'checkbox', summary: 'support',
          options: options(['photos', 'Fotografie'], ['recap', 'Recap video'], ['full', 'Riprese integrali'], ['interviews', 'Interviste'],
            ['social', 'Contenuti social'], ['other', 'Altro']) }
      ] }
    ] },
    { id: 'contact', title: 'Budget e contatti', short: 'Contatti', items: [
      { id: 'event-funding', label: 'Come pensi di sostenere economicamente il progetto?', type: 'checkbox', summary: 'budget',
        options: options(['own', 'Budget proprio'], ['client', 'Budget del committente'], ['tickets', 'Biglietteria'], ['sponsors', 'Sponsorizzazioni'],
          ['public', 'Contributi pubblici o bandi'], ['partners', 'Collaborazioni e partnership'], ['unknown', 'Da definire']) },
      { id: 'event-budget', label: 'Hai già previsto un budget?', type: 'radio', summary: 'budget',
        options: options(['total', "Ho un budget complessivo per l'iniziativa"], ['dr', 'Ho un budget per le attività da affidare a DR'],
          ['costs', 'Vorrei capire i costi'], ['discuss', 'Preferisco parlarne durante un confronto']) },
      { id: 'event-budget-total', label: 'Budget complessivo indicativo', type: 'euro', required: true,
        when: whenSelected('event-budget', 'total'), summary: 'budget' },
      { id: 'event-budget-dr', label: 'Budget indicativo per le attività di DR', type: 'euro', required: true,
        when: whenSelected('event-budget', 'dr'), summary: 'budget' },
      { id: 'event-constraints', label: 'Eventuali vincoli economici o organizzativi', type: 'textarea', summary: 'budget' },
      { ...contactFields('contact'), title: 'Come possiamo contattarti?' }
    ] }
  ],
  summary: {
    title: 'Rivedi la tua richiesta', review: 'Rivedi la richiesta', action: 'Richiedi una proposta per il tuo evento',
    note: 'Valuteremo insieme fattibilità, risorse, modalità di collaborazione e costi.',
    sections: [
      { id: 'profile', title: 'Profilo e ruolo', step: 'profile' },
      { id: 'project', title: 'Iniziativa e obiettivi', step: 'project' },
      { id: 'programming', title: 'Pubblico e programmazione', step: 'production' },
      { id: 'logistics', title: 'Periodo e location', step: 'production' },
      { id: 'support', title: 'Supporto richiesto e blocchi attivi', step: 'production' },
      { id: 'participation', title: 'Partecipazione', step: 'production' },
      { id: 'budget', title: 'Finanziamento e budget', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
