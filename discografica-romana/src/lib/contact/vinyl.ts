import { budgetFields, contactFields, options, profileFields, whenIncludes, whenSelected } from './groups';
import type { Answers, Condition, Field, FieldGroup, Option, Path } from './types';

const formats: Option[] = [
  { value: '7', label: '7"', diameter: 7 },
  { value: '10', label: '10"', diameter: 10 },
  { value: '12', label: '12"', diameter: 12 },
  { value: 'unknown', label: 'Non so ancora quale formato scegliere' }
];
const finishes = options(['black', 'Nero'], ['colored', 'Colorato'], ['clear', 'Trasparente'],
  ['special', 'Effetto speciale'], ['unknown', 'Da definire']);
const swatches: Option[] = [
  { value: 'yellow', label: 'Giallo', swatch: '#efbd17' },
  { value: 'red', label: 'Rosso', swatch: '#bb3439' },
  { value: 'blue', label: 'Blu', swatch: '#325caa' },
  { value: 'green', label: 'Verde', swatch: '#478361' },
  { value: 'white', label: 'Bianco', swatch: '#e6e5de' },
  { value: 'other', label: 'Altro' }
];

export function vinylSwatch(answers: Answers) {
  return answers.finish === 'colored' ? swatches.find(({ value }) => value === answers.color)?.swatch : undefined;
}
const knownDiscs = whenSelected('disc-count', 'single', 'double');
const splitSides = whenSelected('split-sides', 'yes');
const customRun = whenSelected('pressing', 'custom');

function duration(id: string, label: string, when?: Condition): FieldGroup {
  return {
    id, title: label, when, fields: [
      { id: id + '-minutes', label: 'Minuti · ' + label, type: 'number', numeric: 'minutes', summary: 'audio' },
      { id: id + '-seconds', label: 'Secondi · ' + label, type: 'number', numeric: 'seconds', summary: 'audio' }
    ]
  };
}

function undefinedOption(id: string, label: string, summary: string): Field {
  return { id, label, type: 'checkbox', summary, options: options(['unknown', 'Da definire']) };
}

const artistFields: Partial<Record<string, string>> = {
  solo: 'stage-name', band: 'band-name', label: 'represented-artist', management: 'represented-artist'
};
const hasArtistInProfile: Condition = (answers) => {
  const field = artistFields[String(answers.profile)];
  const value = field ? answers[field] : undefined;
  return typeof value === 'string' && Boolean(value.trim());
};

const discFields: readonly Field[] = [
  { id: 'format', label: 'Formato', type: 'radio', visual: 'disc', required: true, summary: 'disc', options: formats },
  { id: 'speed', label: 'Velocità di riproduzione', type: 'radio', summary: 'disc',
    options: options(['33', '33⅓ RPM'], ['45', '45 RPM'], ['unknown', 'Da definire']) },
  { id: 'disc-count', label: 'Numero di dischi per copia', type: 'radio', required: true, summary: 'disc',
    options: options(['single', 'Disco singolo'], ['double', 'Doppio vinile'], ['unknown', 'Altro / da definire']) },
  { id: 'pressing', label: 'Tiratura indicativa', type: 'radio', visual: 'quantity', required: true, summary: 'disc',
    options: options(['100', '100'], ['200', '200'], ['300', '300'], ['500', '500'], ['1000', '1000'],
      ['custom', 'Altra'], ['guidance', 'Ho bisogno di un consiglio sulla tiratura']) },
  { id: 'custom-pressing', label: 'Numero di copie desiderato', type: 'number', numeric: 'integer', required: true, when: customRun, summary: 'disc' },
  { id: 'finish', label: 'Colore e finitura', type: 'radio', visual: 'disc', summary: 'disc',
    options: finishes.map((option) => ({ ...option, diameter: 7 })) },
  { id: 'color', label: 'Preferenza cromatica', type: 'radio', visual: 'swatch', when: whenSelected('finish', 'colored'), summary: 'disc', options: swatches },
  { id: 'custom-color', label: 'Descrivi il colore desiderato', type: 'text', summary: 'disc',
    when: (answers) => answers.finish === 'colored' && answers.color === 'other' },
  { id: 'special-effect', label: "Descrivi l'effetto o inserisci un riferimento", type: 'textarea', summary: 'disc',
    when: whenSelected('finish', 'special') }
];

export const vinylPath = {
  id: 'vinile',
  kicker: 'PRODUZIONE VINILE',
  title: 'Dai una forma fisica alla tua musica.',
  intro: 'Dal suono al supporto, ogni disco racconta una scelta artistica. Realizza il tuo vinile attraverso le competenze e le risorse della rete di Discografica Romana.',
  access: 'Configura il tuo vinile',
  steps: [
    { id: 'profile', title: 'Conosciamoci', items: [
      profileFields(true, 'profile'),
      { id: 'vinyl-experience', label: 'Hai già prodotto un disco in vinile?', type: 'radio', summary: 'profile',
        options: options(['experienced', 'Sì, conosco già il processo'], ['support', 'Sì, ma ho bisogno di supporto per questa produzione'],
          ['first', 'No, è il mio primo vinile']) }
    ] },
    { id: 'project', title: 'Il progetto discografico', items: [
      { id: 'release-title', label: 'Titolo del progetto', type: 'text', summary: 'profile' },
      { id: 'different-artist', label: 'Artista o progetto musicale', type: 'checkbox', when: hasArtistInProfile, summary: 'profile',
        options: options(['different', 'Il progetto riguarda un altro artista o progetto musicale']) },
      { id: 'release-artist', label: 'Artista o progetto musicale', type: 'text', required: true, summary: 'profile',
        when: (answers) => !hasArtistInProfile(answers) || whenIncludes('different-artist', 'different')(answers) },
      { id: 'release-type', label: 'Che tipo di pubblicazione stai realizzando?', type: 'radio', required: true, summary: 'audio',
        options: options(['single', 'Singolo'], ['ep', 'EP'], ['album', 'Album'], ['compilation', 'Compilation'], ['reissue', 'Ristampa'],
          ['special', 'Edizione speciale'], ['other', 'Altro'], ['unknown', 'Da definire']) },
      { id: 'tracks', label: 'Numero di brani', type: 'number', numeric: 'integer', allowUnknown: true, summary: 'audio' },
      duration('total-duration', 'Durata complessiva del repertorio', (answers) => !whenIncludes('duration-unknown', 'unknown')(answers)),
      undefinedOption('duration-unknown', 'Durata complessiva del repertorio', 'audio'),
      { id: 'audio-stage', label: 'A che punto sono i materiali audio?', type: 'radio', required: true, summary: 'audio',
        options: options(['production', 'Il materiale è ancora in produzione'], ['recorded', 'Ho completato le registrazioni'],
          ['mixed', 'Ho completato il mix'], ['digital', 'Ho già i master digitali'], ['vinyl', 'Ho già i master preparati per il vinile'],
          ['review', 'Ho bisogno di una valutazione tecnica']) },
      { id: 'split-sides', label: 'Hai già una suddivisione dei brani per lato?', type: 'radio', summary: 'audio',
        options: options(['yes', 'Sì'], ['no', 'No'], ['unknown', 'Da definire']) },
      { id: 'side-description', label: 'Suddivisione e durata dei lati', type: 'textarea', summary: 'audio',
        when: (answers) => splitSides(answers) && !knownDiscs(answers) },
      duration('side-a', 'Lato A', (answers) => splitSides(answers) && knownDiscs(answers)),
      duration('side-b', 'Lato B', (answers) => splitSides(answers) && knownDiscs(answers)),
      duration('side-c', 'Lato C', (answers) => splitSides(answers) && answers['disc-count'] === 'double'),
      duration('side-d', 'Lato D', (answers) => splitSides(answers) && answers['disc-count'] === 'double'),
      { id: 'materials', label: 'Link al repertorio o ai materiali', type: 'url', summary: 'audio' }
    ] },
    { id: 'disc', title: 'Configura il disco', items: [
      ...discFields,
      { id: 'packaging', label: 'Confezionamento', type: 'radio', summary: 'packaging',
        options: options(['single', 'Copertina singola'], ['gatefold', 'Copertina apribile (gatefold)'],
          ['custom', 'Confezione personalizzata'], ['unknown', 'Da definire insieme']) },
      { id: 'custom-packaging', label: 'Descrivi la confezione desiderata', type: 'textarea', summary: 'packaging',
        when: whenSelected('packaging', 'custom') },
      { id: 'extras', label: 'Elementi aggiuntivi', type: 'checkbox', summary: 'packaging',
        options: options(['sleeve', 'Busta interna personalizzata'], ['insert', 'Inserto stampato'], ['booklet', 'Booklet'],
          ['sticker', 'Sticker'], ['protective', 'Confezionamento protettivo'], ['other', 'Altre personalizzazioni']) },
      { id: 'technical-notes', label: 'Note tecniche', type: 'textarea', summary: 'disc' },
      { id: 'artwork', label: 'Hai già preparato le grafiche per il tuo vinile?', type: 'radio', summary: 'artwork',
        options: options(['ready', 'Sì, ho tutti gli esecutivi pronti'], ['adapt', 'Ho le grafiche, ma devono essere adattate alla stampa'],
          ['concept', 'Ho soltanto un concept grafico'], ['needs-design', 'Ho bisogno di sviluppare le grafiche'], ['unknown', 'Non ho ancora deciso']) },
      { id: 'artwork-link', label: 'Link agli esecutivi', type: 'url', when: whenSelected('artwork', 'ready'), summary: 'artwork' },
      { id: 'artwork-materials', label: 'Descrivi i materiali disponibili', type: 'textarea', when: whenSelected('artwork', 'adapt'), summary: 'artwork' },
      { id: 'visual-references', label: 'Riferimenti visivi', type: 'url', when: whenSelected('artwork', 'concept'), summary: 'artwork' },
      { id: 'edition-needs', label: 'Hai esigenze particolari per la tua edizione?', type: 'textarea', summary: 'packaging',
        help: 'Descrivi eventuali personalizzazioni, materiali, inserti o elementi che vorresti includere.' },
      { id: 'additional-support', label: 'Hai bisogno di supporto oltre alla produzione del vinile?', type: 'checkbox', exclusive: 'none', summary: 'support',
        options: options(['audio', 'Preparazione audio e mastering'], ['design', 'Progettazione grafica'], ['distribution', 'Distribuzione delle copie fisiche'],
          ['promotion', 'Fotografie e contenuti promozionali'], ['event', "Presentazione dell'uscita ed eventuale evento"],
          ['guidance', 'Vorrei valutare le possibilità insieme'], ['none', 'Nessun supporto aggiuntivo']) }
    ] },
    { id: 'contact', title: 'Tempistiche e contatti', items: [
      { id: 'release-timing', label: 'Hai una data di uscita prevista?', type: 'radio', summary: 'timing',
        options: options(['date', 'Sì'], ['period', 'Ho un periodo indicativo'], ['unknown', 'Da definire']) },
      { id: 'release-date', label: 'Data di uscita prevista', type: 'date', required: true, when: whenSelected('release-timing', 'date'), summary: 'timing' },
      { id: 'release-period', label: 'Periodo di uscita', type: 'text', required: true, when: whenSelected('release-timing', 'period'), summary: 'timing' },
      { id: 'delivery-date', label: 'Data di consegna desiderata', type: 'date', allowUnknown: true, summary: 'timing',
        help: 'Hai una data entro cui vorresti ricevere le copie?' },
      { id: 'delivery-place', label: 'Dove dovrebbero essere consegnati i dischi?', type: 'text', placeholder: 'Città e paese', summary: 'timing' },
      budgetFields('budget', 'Hai già previsto un budget?'),
      contactFields('contact')
    ] }
  ],
  summary: {
    title: 'Riepilogo', review: 'Rivedi la richiesta', action: 'Richiedi un preventivo',
    note: 'Le specifiche saranno valutate dallo staff prima della formulazione di un preventivo. La richiesta non costituisce un ordine.',
    sections: [
      { id: 'profile', title: 'Profilo e artista', step: 'profile' },
      { id: 'audio', title: 'Repertorio e materiali audio', step: 'project' },
      { id: 'disc', title: 'Configurazione del disco', step: 'disc' },
      { id: 'packaging', title: 'Confezionamento e personalizzazioni', step: 'disc' },
      { id: 'artwork', title: 'Materiali grafici', step: 'disc' },
      { id: 'support', title: 'Supporto aggiuntivo', step: 'disc' },
      { id: 'timing', title: 'Tempistiche e consegna', step: 'contact' },
      { id: 'budget', title: 'Budget', step: 'contact' },
      { id: 'contact', title: 'Recapiti', step: 'contact' }
    ]
  }
} satisfies Path;
