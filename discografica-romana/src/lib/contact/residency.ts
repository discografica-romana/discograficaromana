import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Path } from './types';

export const residencyPath = {
  id: 'residenza',
  kicker: 'RESIDENZE ARTISTICHE',
  title: 'Dai tempo e spazio alla tua musica.',
  intro: 'Un periodo di lavoro immersivo per sviluppare le tue idee, sperimentare e confrontarti con altri professionisti. Raccontaci il tuo progetto e costruiamo insieme la tua esperienza a Muziki Factory.',
  access: 'Organizza la tua residenza',
  steps: [
    { id: 'profile', title: 'Conosciamoci', items: [
      profileFields(true, 'profile'),
      { id: 'residency-for', label: 'Per chi stai organizzando la residenza?', type: 'radio', required: true, summary: 'profile',
        options: options(['self', 'Per me'], ['band', 'Per la mia band o il mio collettivo'],
          ['represented', 'Per un artista o un progetto che rappresento'], ['group', 'Per un gruppo di artisti'], ['other', 'Altro']) },
      { id: 'participants', label: 'Quante persone parteciperanno?', type: 'number', numeric: 'integer', required: true,
        allowUnknown: true, help: 'Indica il numero complessivo dei partecipanti.', summary: 'profile' },
      { id: 'origin', label: 'Da dove venite?', type: 'text', placeholder: 'Città o paese', summary: 'profile' }
    ] },
    { id: 'project', title: 'Il progetto artistico', items: [
      { id: 'goals', label: "Qual è l'obiettivo della tua residenza?", type: 'checkbox', required: true, summary: 'project',
        options: options(['writing', 'Scrivere nuova musica'], ['arranging', 'Sviluppare arrangiamenti'],
          ['research', 'Sperimentare e fare ricerca sonora'], ['demos', 'Realizzare demo e preproduzioni'],
          ['record', 'Registrare un singolo, EP o album'], ['complete', 'Completare un progetto già avviato'],
          ['live', 'Preparare un live'], ['media', 'Realizzare contenuti audio e video'],
          ['exchange', 'Confrontarmi con altri artisti e professionisti'], ['other', 'Altro']) },
      { id: 'other-goal', label: 'Specifica il tuo obiettivo', type: 'textarea', required: true,
        when: whenIncludes('goals', 'other'), summary: 'project' },
      { id: 'residency-stage', label: 'A che punto è il progetto?', type: 'radio', required: true, summary: 'project',
        options: options(['idea', 'Idea'], ['writing', 'Scrittura'], ['demo', 'Demo'], ['preproduction', 'Preproduzione'],
          ['recording', 'Registrazione'], ['finalizing', 'Finalizzazione'], ['unknown', 'Da definire']) },
      { id: 'music-description', label: 'Come descriveresti la tua musica?', type: 'text', summary: 'project' },
      { id: 'ensemble', label: 'Quali strumenti o formazioni saranno coinvolti?', type: 'text', summary: 'project' },
      { id: 'idea', label: 'Raccontaci il tuo progetto', type: 'textarea', required: true, summary: 'project',
        help: 'Raccontaci da dove nasce il progetto, che cosa vorresti sviluppare durante la residenza e quale risultato vorresti raggiungere.' },
      { id: 'materials', label: 'Hai materiali che possiamo ascoltare o consultare?', type: 'url', summary: 'project' }
    ] },
    { id: 'residency', title: 'La tua residenza', items: [
      { id: 'duration', label: 'Quanto tempo vorresti dedicare al progetto?', type: 'radio', required: true, summary: 'timing',
        options: options(['day', 'Una giornata'], ['short', 'Da 2 a 3 giorni'], ['week', 'Da 4 a 7 giorni'], ['long', 'Più di una settimana'],
          ['custom', 'Ho in mente una durata specifica'], ['unknown', 'Da definire insieme']) },
      { id: 'working-days', label: 'Numero indicativo di giornate di lavoro', type: 'number', numeric: 'integer', required: true,
        when: whenSelected('duration', 'custom'), summary: 'timing' },
      { id: 'period-type', label: 'Quando vorresti organizzare la residenza?', type: 'radio', required: true, summary: 'timing',
        options: options(['dates', 'Ho già individuato delle date'], ['period', 'Ho un periodo indicativo, ma sono flessibile'],
          ['unknown', 'Non ho ancora deciso']) },
      { id: 'residency-dates', when: whenSelected('period-type', 'dates'), fields: [
        { id: 'date-start', label: 'Dal', type: 'date', required: true, summary: 'timing' },
        { id: 'date-end', label: 'Al', type: 'date', from: 'date-start', required: true, summary: 'timing' }
      ] },
      { id: 'desired-period', label: 'Periodo desiderato', type: 'text', required: true, placeholder: 'Es. primavera 2027',
        when: whenSelected('period-type', 'period'), summary: 'timing' },
      { id: 'spaces', label: 'Di quali spazi pensi di avere bisogno?', type: 'checkbox', summary: 'resources',
        options: options(['recording', 'Studio di registrazione'], ['rehearsal', 'Sala prove e preproduzione'],
          ['media', 'Spazio per riprese audio e video'], ['live', 'Spazio per preparazione live'], ['guidance', 'Vorrei farmi consigliare']) },
      { id: 'residency-gear', label: 'Hai esigenze particolari di strumentazione?', type: 'radio', summary: 'resources',
        options: options(['own', 'Porterò la mia strumentazione'], ['studio', 'Vorrei utilizzare la strumentazione degli studi'],
          ['both', 'Entrambe le possibilità'], ['guidance', 'Ho bisogno di un consiglio']) },
      { id: 'residency-gear-details', label: 'Strumenti o attrezzature di cui potresti avere bisogno', type: 'textarea',
        placeholder: 'Es. pianoforte, amplificatori, sintetizzatori', when: whenSelected('residency-gear', 'studio', 'both'), summary: 'resources' },
      { id: 'professionals', label: 'Quali figure professionali vorresti coinvolgere?', type: 'checkbox', summary: 'support',
        options: options(['producer', 'Producer'], ['engineer', 'Sound engineer'], ['musicians', 'Musicisti e turnisti'],
          ['arranger', 'Arrangiatore'], ['direction', 'Direzione artistica'], ['media', 'Fotografo o videomaker'],
          ['own', 'Ho già un mio team'], ['unknown', 'Da definire insieme']) },
      { id: 'lodging', label: 'Hai bisogno di supporto per il pernottamento?', type: 'radio', summary: 'logistics',
        options: options(['yes', 'Sì, vorrei informazioni sulle possibilità di alloggio'], ['no', 'No, siamo già organizzati'], ['unknown', 'Da valutare']) },
      { id: 'lodging-details', when: whenSelected('lodging', 'yes'), fields: [
        { id: 'lodging-count', label: 'Numero di persone da ospitare', type: 'number', numeric: 'integer', summary: 'logistics' },
        { id: 'lodging-needs', label: 'Eventuali esigenze organizzative', type: 'textarea', summary: 'logistics' }
      ] },
      budgetFields('budget', 'Hai già previsto un budget?', 'Budget complessivo indicativo in euro'),
      { id: 'logistics', label: 'Altre esigenze organizzative', type: 'textarea', summary: 'logistics' }
    ] },
    { id: 'contact', title: 'Recapiti', heading: 'Come possiamo contattarti?', items: [
      contactFields('contact'),
      { id: 'residency-next-step', label: 'Come preferiresti proseguire?', type: 'radio', summary: 'budget',
        options: options(['proposal', 'Ricevere informazioni e una proposta'], ['meeting', 'Organizzare un primo incontro conoscitivo'],
          ['visit', 'Effettuare un sopralluogo a Muziki Factory'], ['none', 'Non ho preferenze']) }
    ] }
  ],
  summary: {
    title: 'Riepilogo', review: 'Rivedi la richiesta', action: 'Richiedi la tua residenza',
    note: 'La richiesta non costituisce una conferma di prenotazione.',
    sections: [
      { id: 'profile', title: 'Profilo e partecipanti', step: 'profile' },
      { id: 'project', title: 'Progetto', step: 'project' },
      { id: 'timing', title: 'Periodo e durata', step: 'residency' },
      { id: 'resources', title: 'Spazi e risorse', step: 'residency' },
      { id: 'support', title: 'Supporto professionale', step: 'residency' },
      { id: 'logistics', title: 'Logistica', step: 'residency' },
      { id: 'budget', title: 'Budget e prossimo passo', step: 'residency' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
