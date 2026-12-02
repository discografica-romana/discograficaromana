type Field = { label: string; placeholder: string };
type RequestExample = { label: string; title: string; intro: string; fields: readonly [Field, Field] };

export const requests = {
  residenza: {
    label: 'Una residenza', title: 'Racconta la tua idea di residenza',
    intro: 'Indica a che punto sei e cosa vorresti portare a casa dal lavoro in studio.',
    fields: [
      { label: 'Obiettivo della residenza', placeholder: 'Es. sviluppare tre bozze' },
      { label: 'Periodo e persone coinvolte', placeholder: 'Es. tre giorni, un trio' }
    ]
  },
  vinile: {
    label: 'Un disco in vinile', title: 'Prepara una richiesta per il vinile',
    intro: 'Indica il formato che immagini e lo stato dell’audio e della grafica.',
    fields: [
      { label: 'Formato e tiratura indicativa', placeholder: 'Es. LP 12″, tiratura da definire' },
      { label: 'File e tempi', placeholder: 'Es. master da verificare' }
    ]
  },
  uscita: {
    label: 'Un’uscita discografica', title: 'Organizza la tua uscita',
    intro: 'Indica il formato e gli elementi già pronti per la pubblicazione.',
    fields: [
      { label: 'Tipo di uscita', placeholder: 'Es. singolo digitale' },
      { label: 'Materiali e calendario', placeholder: 'Es. audio pronto, data da concordare' }
    ]
  },
  evento: {
    label: 'Un evento o progetto culturale', title: 'Proponi un evento o un progetto',
    intro: 'Racconta il formato, il pubblico e le esigenze di produzione.',
    fields: [
      { label: 'Idea e pubblico', placeholder: 'Es. ascolto aperto al quartiere' },
      { label: 'Periodo e necessità', placeholder: 'Es. primavera, spazio e registrazione' }
    ]
  },
  altro: {
    label: 'Un’altra collaborazione', title: 'Presenta la tua proposta',
    intro: 'Spiega cosa stai costruendo e dove potrebbe entrare il collettivo.',
    fields: [
      { label: 'Idea', placeholder: 'Es. una serie di incontri sul suono' },
      { label: 'Contributo che cerchi', placeholder: 'Es. produzione, spazio o competenze' }
    ]
  }
} satisfies Record<string, RequestExample>;

export type RequestKind = keyof typeof requests;
