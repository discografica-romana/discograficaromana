import type { Condition, Field, FieldGroup } from './types';

export const whenSelected = (id: string, ...values: string[]): Condition =>
  (answers) => values.some((value) => answers[id] === value);

export const whenIncludes = (id: string, ...values: string[]): Condition =>
  (answers) => {
    const selected = answers[id];
    return Array.isArray(selected) && values.some((value) => selected.includes(value));
  };

export function options(...entries: [string, string][]) {
  return entries.map(([value, label]) => ({ value, label }));
}

export function profileFields(required: boolean, summary: string, representedArtistRequired = false): FieldGroup {
  const identity = (id: string, label: string, mandatory: boolean, ...profiles: string[]): Field => ({
    id, label, type: 'text', summary, required: required && mandatory,
    when: whenSelected('profile', ...profiles)
  });

  return {
    id: 'profile-fields',
    shared: true,
    fields: [
      {
        id: 'profile', label: 'Come ti presenti?', type: 'radio', required, summary,
        options: [
          { value: 'solo', label: 'Artista solista / interprete' },
          { value: 'band', label: 'Band o collettivo' },
          { value: 'producer', label: 'Producer o sound engineer' },
          { value: 'label', label: 'Etichetta discografica' },
          { value: 'management', label: 'Management o agenzia artistica' },
          { value: 'brand', label: 'Agenzia creativa o brand' },
          { value: 'organizer', label: 'Organizzatore di eventi' },
          { value: 'association', label: 'Ente o associazione culturale' },
          { value: 'professional', label: 'Altro professionista' },
          { value: 'private', label: 'Privato / Altro' }
        ]
      },
      identity('stage-name', 'Nome artistico', false, 'solo'),
      identity('band-name', 'Nome della band o del collettivo', true, 'band'),
      identity('professional-name', 'Nome professionale', false, 'producer'),
      identity('label-name', "Nome dell'etichetta", true, 'label'),
      identity('management-name', "Nome dell'organizzazione", true, 'management'),
      identity('represented-artist', representedArtistRequired ? 'Per quale artista stai presentando la richiesta?' : 'Artista rappresentato',
        representedArtistRequired, 'label', 'management'),
      identity('company-name', "Nome dell'azienda", true, 'brand'),
      identity('organizer-name', "Nome dell'organizzazione", false, 'organizer'),
      identity('association-name', "Nome dell'ente o dell'associazione", true, 'association'),
      identity('profession', 'Ambito di attività', false, 'professional')
    ]
  };
}

export function contactFields(summary: string): FieldGroup {
  return {
    id: 'contact-fields',
    shared: true,
    fields: [
      { id: 'name', label: 'Nome e cognome del referente', type: 'text', required: true, summary },
      { id: 'email', label: 'Email', type: 'email', required: true, summary },
      { id: 'phone', label: 'Telefono', type: 'tel', summary },
      { id: 'additional-info', label: 'Informazioni aggiuntive', type: 'textarea', summary }
    ]
  };
}

export function budgetFields(summary: string, label = 'Hai già previsto un budget per questo progetto?', amountLabel = 'Budget indicativo in euro'): FieldGroup {
  return {
    id: 'budget-fields',
    fields: [
      {
        id: 'budget', label, type: 'radio', summary,
        options: [
          { value: 'amount', label: 'Sì, ho un budget indicativo.' },
          { value: 'costs', label: 'Ho bisogno di capire i costi.' },
          { value: 'discuss', label: 'Preferisco parlarne durante un primo confronto.' }
        ]
      },
      { id: 'budget-amount', label: amountLabel, type: 'euro', required: true, when: whenSelected('budget', 'amount'), summary }
    ]
  };
}

export function timingFields(summary: string): FieldGroup {
  return {
    id: 'timing-fields',
    fields: [
      {
        id: 'deadline', label: 'Hai una scadenza?', type: 'radio', summary,
        options: [
          { value: 'date', label: 'Sì, ho una data indicativa.' },
          { value: 'period', label: 'Ho un periodo indicativo, ma sono flessibile.' },
          { value: 'none', label: 'Non ancora.' }
        ]
      },
      { id: 'desired-date', label: 'Data desiderata', type: 'date', required: true, when: whenSelected('deadline', 'date'), summary },
      { id: 'desired-period', label: 'Periodo desiderato', type: 'text', placeholder: 'Es. primavera 2027', required: true, when: whenSelected('deadline', 'period'), summary }
    ]
  };
}
