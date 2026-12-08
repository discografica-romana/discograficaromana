import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Answers, Path } from './types';

const purposes = [
  { value: 'use', label: 'Utilizzare uno studio', description: 'Richiedere uno spazio per una sessione di lavoro.' },
  { value: 'visit', label: 'Visitare Muziki Factory', description: 'Conoscere gli ambienti, le attrezzature e le persone.' },
  { value: 'gear', label: 'Informazioni sulla strumentazione', description: 'Approfondire le risorse tecniche disponibili negli studi.' },
  { value: 'info', label: 'Ricevere informazioni', description: 'Capire quali spazi siano più adatti alle proprie esigenze.' }
] as const;

const activities = options(['rehearsal', 'Prove musicali'], ['writing', 'Scrittura e arrangiamento'], ['preproduction', 'Preproduzione'],
  ['instruments', 'Registrazione di strumenti'], ['vocals', 'Registrazione di voci'], ['electronic', 'Produzione elettronica'],
  ['editing', 'Editing e postproduzione'], ['mix', 'Mix'], ['listening', 'Ascolto e valutazione del materiale'],
  ['research', 'Ricerca sonora e sperimentazione'], ['media', 'Riprese fotografiche o video'], ['other', 'Altro']);
const actions = {
  use: 'Richiedi disponibilità',
  visit: 'Richiedi un sopralluogo',
  gear: 'Richiedi informazioni sulla strumentazione',
  info: 'Richiedi informazioni'
};
const visiting = whenSelected('studio-purpose', 'visit');
const contact = contactFields('contact');
const visitContact = {
  ...contact,
  id: 'visit-additional-info',
  fields: contact.fields.filter(({ id }) => id === 'additional-info')
};

export function studioPrefill(params: URLSearchParams): Answers {
  if (params.get('richiesta') !== 'studi') return {};
  const purpose = params.get('esigenza');
  return purpose === 'use' || purpose === 'visit' ? { 'studio-purpose': purpose } : {};
}

export const studiosPath = {
  id: 'studi',
  kicker: 'SPAZI E STUDI',
  title: 'Uno spazio per le tue idee.',
  intro: 'Muziki Factory è il luogo in cui prende forma Discografica Romana. Scopri gli ambienti, gli strumenti e le possibilità di lavoro all’interno dei nostri spazi.',
  access: 'Richiedi uno studio',
  steps: [
    { id: 'purpose', title: 'La tua esigenza', items: [
      { id: 'studio-purpose', label: 'Come possiamo aiutarti?', type: 'radio', required: true, summary: 'purpose', options: purposes }
    ] },
    { id: 'details', title: 'Organizziamoci',
      preview: { choice: 'studio-purpose', note: 'Le domande compariranno dopo la scelta in «La tua esigenza».' },
      items: [
      { id: 'studio-session', title: 'Organizza la tua sessione', when: whenSelected('studio-purpose', 'use'),
        note: 'Le preferenze espresse saranno valutate in base alle caratteristiche degli spazi e alla loro disponibilità.',
        fields: [
          { id: 'studio-activities', label: 'Per quale attività hai bisogno dello studio?', type: 'checkbox', required: true, summary: 'activity', options: activities },
          { id: 'other-activity', label: "Descrivi l'attività", type: 'textarea', required: true,
            when: whenIncludes('studio-activities', 'other'), summary: 'activity' },
          { id: 'studio', label: 'Hai già individuato uno studio?', type: 'radio', required: true, summary: 'activity',
            options: options(['studio-1', 'Studio 1'], ['studio-2', 'Studio 2'], ['guidance', 'Vorrei farmi consigliare']) },
          { id: 'technical-support', label: 'Hai bisogno di supporto tecnico?', type: 'radio', required: true, summary: 'resources',
            options: options(['self', 'Lavorerò autonomamente'], ['own', 'Porterò il mio tecnico'],
              ['requested', 'Vorrei richiedere il supporto di un tecnico'], ['unknown', 'Da definire']) },
          { id: 'studio-gear', label: 'Quale strumentazione vorresti utilizzare?', type: 'radio', summary: 'resources',
            options: options(['own', 'La mia strumentazione'], ['studio', 'La strumentazione dello studio'],
              ['both', 'Entrambe'], ['guidance', 'Vorrei farmi consigliare']) },
          { id: 'studio-gear-details', label: 'Strumentazione desiderata', type: 'textarea', summary: 'resources',
            placeholder: 'Indica strumenti, microfoni, outboard o altre attrezzature.', when: whenSelected('studio-gear', 'studio', 'both') },
          { id: 'recording-details', label: 'Che cosa vorresti registrare?', type: 'textarea', summary: 'activity',
            placeholder: 'Strumenti, voci e formazione coinvolta', when: whenIncludes('studio-activities', 'instruments', 'vocals') },
          { id: 'session-participants', label: 'Numero indicativo di partecipanti', type: 'number', numeric: 'integer', summary: 'participants' }
        ]
      },
      { id: 'studio-timing', title: 'Quando hai bisogno dello studio?', when: whenSelected('studio-purpose', 'use'), fields: [
        { id: 'frequency', label: 'Con quale frequenza?', type: 'radio', required: true, summary: 'timing',
          options: options(['single', 'Una singola sessione'], ['multiple', 'Più sessioni'],
            ['recurring', 'Utilizzo periodico o continuativo'], ['unknown', 'Da definire']) },
        { id: 'frequency-details', label: 'Numero di sessioni o frequenza desiderata', type: 'text', summary: 'timing',
          placeholder: 'Es. una sessione a settimana', when: whenSelected('frequency', 'multiple', 'recurring') },
        { id: 'session-duration', label: 'Quanto dovrebbe durare ogni sessione?', type: 'radio', required: true, summary: 'timing',
          options: options(['hours', 'Alcune ore'], ['half', 'Mezza giornata'], ['day', 'Una giornata'],
            ['days', 'Più giornate consecutive'], ['unknown', 'Da definire']) },
        { id: 'session-hours', label: 'Numero indicativo di ore', type: 'number', numeric: 'positive', summary: 'timing',
          when: whenSelected('session-duration', 'hours') },
        { id: 'session-days', label: 'Numero indicativo di giornate', type: 'number', numeric: 'integer', summary: 'timing',
          when: whenSelected('session-duration', 'days') },
        { id: 'session-period-type', label: 'Hai già individuato un periodo?', type: 'radio', required: true, summary: 'timing',
          options: options(['dates', 'Ho già individuato delle date'], ['period', 'Ho un periodo indicativo'], ['unknown', 'Non ho ancora deciso']) },
        { id: 'session-start', label: 'Data desiderata o inizio del periodo', type: 'date', required: true, summary: 'timing',
          when: whenSelected('session-period-type', 'dates') },
        { id: 'session-end', label: 'Fine del periodo', type: 'date', from: 'session-start', summary: 'timing',
          when: (answers) => answers['session-period-type'] === 'dates'
            && (answers['session-duration'] === 'days' || answers.frequency === 'multiple') },
        { id: 'session-period', label: 'Periodo desiderato', type: 'text', required: true, summary: 'timing',
          placeholder: 'Es. durante il mese di gennaio', when: whenSelected('session-period-type', 'period') },
        { id: 'preferred-hours', label: 'Preferenze di orario', type: 'text', placeholder: 'Es. pomeriggio, sera, fine settimana', summary: 'timing' },
        ...budgetFields('budget', 'Hai già previsto un budget?').fields,
        { id: 'technical-needs', label: 'Altre esigenze tecniche', type: 'textarea', summary: 'resources' }
      ] },
      { id: 'studio-visit', title: 'Vieni a conoscerci.', intro: 'Scopri gli spazi di Muziki Factory e confrontati con noi sulle possibilità per il tuo progetto.',
        when: visiting, fields: [
          { id: 'visit-interests', label: 'Che cosa ti piacerebbe approfondire durante la visita?', type: 'checkbox', summary: 'visit',
            options: options(['recording', 'Gli studi di registrazione'], ['rehearsal', 'Le sale di prova e preproduzione'],
              ['gear', 'La strumentazione'], ['residencies', 'Le residenze artistiche'], ['production', 'Le possibilità di produzione musicale'],
              ['collective', 'Le attività del collettivo'], ['collaboration', 'Possibili collaborazioni'],
              ['general', 'Vorrei semplicemente conoscere la realtà']) },
          { id: 'visit-participants', label: 'Quante persone parteciperanno alla visita?', type: 'number', numeric: 'integer', summary: 'participants' },
          { id: 'visit-period-type', label: 'Quando preferiresti venire?', type: 'radio', summary: 'timing',
            options: options(['date', 'Ho in mente una data'], ['period', 'Ho un periodo indicativo'], ['flexible', 'Possiamo concordarlo insieme']) },
          { id: 'visit-date', label: 'Data preferita', type: 'date', required: true, summary: 'timing', when: whenSelected('visit-period-type', 'date') },
          { id: 'visit-period', label: 'Periodo preferito', type: 'text', required: true, summary: 'timing',
            placeholder: 'Es. la prossima settimana', when: whenSelected('visit-period-type', 'period') }
        ]
      },
      { ...visitContact, when: visiting },
      { id: 'studio-gear-info', when: whenSelected('studio-purpose', 'gear'), fields: [
        { id: 'gear-types', label: 'Che tipo di strumentazione ti interessa?', type: 'checkbox', required: true, summary: 'gear',
          options: options(['synths', 'Sintetizzatori e drum machine'], ['keys', 'Pianoforti e tastiere'], ['guitars', 'Chitarre, bassi e amplificatori'],
            ['drums', 'Batterie e percussioni'], ['mics', 'Microfoni e preamplificatori'], ['outboard', 'Outboard analogico'],
            ['recording', 'Sistemi di registrazione'], ['monitoring', 'Sistemi di ascolto'], ['other', 'Altro']) },
        { id: 'gear-model', label: 'Cerchi uno strumento o un modello specifico?', type: 'text', summary: 'gear' },
        { id: 'gear-activity', label: 'Per quale attività vorresti utilizzarlo?', type: 'radio', summary: 'gear',
          options: [...activities, { value: 'unknown', label: 'Da definire' }] },
        { id: 'gear-information', label: 'Quali informazioni vorresti ricevere?', type: 'checkbox', required: true, summary: 'gear',
          options: options(['availability', 'Disponibilità dello strumento'], ['specs', 'Caratteristiche tecniche'],
            ['session', 'Possibilità di utilizzo durante una sessione'], ['visit', 'Possibilità di provarlo durante una visita'],
            ['support', 'Supporto tecnico per il suo utilizzo'], ['compatibility', 'Compatibilità con il mio progetto'], ['other', 'Altro']) },
        { id: 'gear-request', label: 'Descrivi la tua richiesta', type: 'textarea', summary: 'gear' }
      ] },
      { id: 'studio-general-info', when: whenSelected('studio-purpose', 'info'), fields: [
        { id: 'studio-information', label: 'Quali informazioni vorresti ricevere?', type: 'textarea', required: true, summary: 'info' },
        { id: 'idea', label: "Hai in mente un progetto o un'attività?", type: 'textarea', summary: 'info' },
        { id: 'materials', label: 'Link a materiali di riferimento', type: 'url', summary: 'info' }
      ] }
    ] },
    { id: 'contact', title: 'Contatti', heading: 'Come possiamo contattarti?', items: [
      profileFields(true, 'contact'),
      { ...contact, fields: contact.fields.map((field) => field.id === 'additional-info'
        ? { ...field, when: (answers) => !visiting(answers) }
        : field) }
    ] }
  ],
  summary: {
    title: 'Riepilogo', review: 'Rivedi la richiesta',
    action: (answers) => actions[answers['studio-purpose'] as keyof typeof actions] ?? actions.info,
    note: (answers) => answers['studio-purpose'] === 'use'
      ? 'Verificheremo insieme la disponibilità degli spazi e delle risorse richieste. La richiesta non costituisce una prenotazione.'
      : undefined,
    sections: [
      { id: 'purpose', title: 'Esigenza', step: 'purpose' },
      { id: 'activity', title: 'Attività e studio', step: 'details' },
      { id: 'visit', title: 'Visita', step: 'details' },
      { id: 'gear', title: 'Strumentazione', step: 'details' },
      { id: 'info', title: 'Informazioni', step: 'details' },
      { id: 'participants', title: 'Partecipanti', step: 'details' },
      { id: 'timing', title: 'Periodo e durata', step: 'details' },
      { id: 'resources', title: 'Supporto e risorse', step: 'details' },
      { id: 'budget', title: 'Budget', step: 'details' },
      { id: 'contact', title: 'Profilo e recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
