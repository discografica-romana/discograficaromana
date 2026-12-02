export type Link = { label: string; href: string };
export type Artwork = 'grooves' | 'signal' | 'grid' | 'rings';

export type Artist = {
  slug: string;
  title: string;
  summary: string;
  bio: string;
  relationship: 'Resident' | 'Ospite in residenza' | 'Collaborazione';
  art: Artwork;
  project: { title: string; text: string };
  links?: Link[];
};

export const artists: Artist[] = [
  {
    slug: 'resident-a', title: 'Resident A', summary: 'Scrittura elettronica, campionamento e sintesi.',
    bio: 'Un progetto solista che trasforma registrazioni d’ambiente in brani elettronici.',
    relationship: 'Resident', art: 'grooves',
    project: { title: 'Mappe di ascolto', text: 'Un EP immaginario sviluppato a partire da tre registrazioni sul campo.' }
  },
  {
    slug: 'resident-b', title: 'Resident B', summary: 'Canzone d’autore e arrangiamenti essenziali.',
    bio: 'Un progetto che lavora sulla voce e su arrangiamenti costruiti in sala prove.',
    relationship: 'Resident', art: 'signal',
    project: { title: 'La stanza accanto', text: 'Un singolo d’esempio, dalla demo chitarra e voce alla presa definitiva.' }
  },
  {
    slug: 'resident-c', title: 'Resident C', summary: 'Improvvisazione, percussioni e presa diretta.',
    bio: 'Un trio che usa le sessioni di registrazione per osservare come cambiano le improvvisazioni.',
    relationship: 'Resident', art: 'grid',
    project: { title: 'Sessione aperta', text: 'Una registrazione dal vivo in studio, con una selezione di take.' }
  },
  {
    slug: 'resident-d', title: 'Resident D', summary: 'Produzione strumentale e texture ambient.',
    bio: 'Un progetto di ricerca sul suono tra sintetizzatori e strumenti acustici trattati.',
    relationship: 'Resident', art: 'rings',
    project: { title: 'Luce indiretta', text: 'Un lavoro immaginario in cui ogni brano parte da una singola sorgente sonora.' }
  },
  {
    slug: 'ospite-a', title: 'Ospite A', summary: 'Una residenza breve per trasformare appunti in demo.',
    bio: 'Un ospite immaginario arriva con bozze da riascoltare insieme e un obiettivo per la sessione.',
    relationship: 'Ospite in residenza', art: 'rings',
    project: { title: 'Tre giorni in studio', text: 'Una residenza dimostrativa dedicata a due brani e alla documentazione del processo.' }
  },
  {
    slug: 'collaborazione-a', title: 'Collaborazione A', summary: 'Un incontro tra un progetto musicale e uno sguardo visivo.',
    bio: 'Un esempio di collaborazione puntuale tra un ensemble e un team video intorno a una ripresa dal vivo.',
    relationship: 'Collaborazione', art: 'signal',
    project: { title: 'Una take, due camere', text: 'Un progetto immaginario pensato per raccontare un brano in presa diretta.' }
  }
];

export const relationships: Record<Artist['relationship'], string> = {
  Resident: 'Esempio di un percorso continuativo di ricerca e produzione con il collettivo.',
  'Ospite in residenza': 'Esempio di un periodo di lavoro negli spazi di DR, con tempi e obiettivi concordati.',
  Collaborazione: 'Esempio di un lavoro condiviso intorno a un singolo progetto.'
};

export type Service = {
  slug: string;
  title: string;
  summary: string;
  audience: string;
  activities: string[];
  example: string;
  request: 'produzione' | 'vinile' | 'audiovisivo' | 'uscita' | 'evento';
};

export const services: Service[] = [
  {
    slug: 'produzione-musicale', title: 'Produzione musicale', summary: 'Dalla scrittura al master, con un percorso costruito sul progetto.',
    audience: 'Artisti indipendenti, band e producer con un’idea, una demo o brani da finalizzare.',
    activities: ['Ascolto e preproduzione', 'Arrangiamento e registrazione', 'Mix, revisioni e preparazione del master'],
    example: 'Due sessioni per scegliere l’arrangiamento di una demo voce e chitarra e registrarla in presa diretta.',
    request: 'produzione'
  },
  {
    slug: 'vinile', title: 'Vinile', summary: 'Dalla preparazione dell’audio alle scelte di formato e confezione.',
    audience: 'Artisti, etichette e collettivi che vogliono preparare un’edizione fisica.',
    activities: ['Verifica di master e grafiche', 'Scelta di formato e tiratura', 'Pianificazione di ascolto e consegna'],
    example: 'Una piccola etichetta prepara la prima edizione di un EP, confrontando durata dei lati, copertina e tempi.',
    request: 'vinile'
  },
  {
    slug: 'foto-video-live-session', title: 'Foto, video e live session', summary: 'Immagini e riprese che raccontano come suona un progetto.',
    audience: 'Artisti e realtà culturali che cercano materiale visivo per documentare o presentare un lavoro.',
    activities: ['Sviluppo del soggetto', 'Riprese e registrazione dal vivo', 'Montaggio e consegna'],
    example: 'Un trio registra due brani in studio. Audio multitraccia e riprese seguono la stessa esecuzione.',
    request: 'audiovisivo'
  },
  {
    slug: 'distribuzione-uscita', title: 'Distribuzione e preparazione dell’uscita', summary: 'Metadati, crediti e materiali per organizzare una pubblicazione.',
    audience: 'Progetti con brani pronti o quasi pronti e una pubblicazione da pianificare.',
    activities: ['Revisione di crediti e metadati', 'Preparazione di audio e copertina', 'Calendario di consegna e pubblicazione'],
    example: 'Per un singolo vengono raccolti master, crediti e copertina. Il calendario distingue consegna, annuncio e pubblicazione.',
    request: 'uscita'
  },
  {
    slug: 'eventi-progetti-culturali', title: 'Eventi e progetti culturali', summary: 'Dagli ascolti collettivi ai progetti che mettono in relazione musica e territorio.',
    audience: 'Artisti, associazioni e spazi con un progetto aperto al pubblico.',
    activities: ['Definizione del formato e del pubblico', 'Coordinamento tecnico e artistico', 'Documentazione audio e video'],
    example: 'Un ascolto guidato in studio alterna brani in lavorazione e una conversazione tra artisti e pubblico.',
    request: 'evento'
  }
];

export const categories = ['Dentro DR', 'Residenze', 'Artisti', 'Gear', 'Uscite', 'Scena ed eventi'] as const;
export type Category = (typeof categories)[number];

export type Article = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  author: string;
  date: string;
  art: Artwork;
  layout?: 'notes';
  sections: { title: string; text: string }[];
  related: Link[];
};

const author = 'Redazione DR · firma dimostrativa';

export const articles: Article[] = [
  {
    slug: 'diario-di-una-sessione', title: 'Diario di una sessione', summary: 'Dalle prime prove alle scelte che rimangono in una registrazione.',
    category: 'Dentro DR', author, date: '2026-11-25', art: 'signal',
    sections: [
      { title: 'Il primo ascolto', text: 'Nel racconto di esempio il gruppo arriva con tre versioni dello stesso brano. Si ascoltano insieme, prendendo nota dei punti in cui cambiano l’energia e il rapporto tra gli strumenti.' },
      { title: 'Le decisioni in comune', text: 'Il gruppo annota per ogni take cosa conservare, cosa riascoltare e cosa provare il giorno dopo. Le note rimangono a disposizione di tutte le persone coinvolte.' }
    ],
    related: [{ label: 'La discografica', href: '/about' }, { label: 'Resident C', href: '/artists/resident-c' }]
  },
  {
    slug: 'una-catena-per-la-voce', title: 'Una catena per la voce', summary: 'Microfono, preamplificatore e ascolto prima di premere Rec.',
    category: 'Gear', author, date: '2026-11-20', art: 'grid', layout: 'notes',
    sections: [
      { title: 'Microfono e posizione', text: 'La scheda dimostrativa confronta due distanze dal microfono. La scelta dipende dal fraseggio, dal rumore dell’ambiente e da quanta stanza si vuole conservare.' },
      { title: 'Livello e ascolto', text: 'Si registrano due prove a livelli comparabili e si riascoltano in cuffia e sui monitor. Una piccola variazione di posizione può contare più di un nuovo passaggio nella catena.' }
    ],
    related: [{ label: 'Produzione musicale', href: '/services/produzione-musicale' }, { label: 'Studi', href: '/studios' }]
  },
  {
    slug: 'mappe-di-ascolto', title: 'Mappe di ascolto', summary: 'Un EP immaginario che parte da passi, voci lontane e rumore di fondo.',
    category: 'Uscite', author, date: '2026-11-16', art: 'grooves',
    sections: [
      { title: 'Il progetto', text: 'In questa uscita dimostrativa Resident A raccoglie tre frammenti d’ambiente. Ogni traccia conserva un suono riconoscibile e gli costruisce intorno un arrangiamento diverso.' },
      { title: 'La scheda dell’uscita', text: 'Formato di esempio: EP digitale, tre brani. I materiali di ascolto e i crediti completi trovano spazio qui quando sono confermati.' }
    ],
    related: [{ label: 'Resident A', href: '/artists/resident-a' }, { label: 'Preparazione dell’uscita', href: '/services/distribuzione-uscita' }]
  },
  {
    slug: 'tre-giorni-in-studio', title: 'Tre giorni in studio', summary: 'Un taccuino per passare da un’idea a due demo ascoltabili.',
    category: 'Residenze', author, date: '2026-11-12', art: 'rings', layout: 'notes',
    sections: [{ title: 'Il taccuino', text: 'L’ospite immaginario dedica il primo giorno al confronto, il secondo alla registrazione e l’ultimo a un ascolto condiviso. Le bozze finali diventano la base del lavoro successivo.' }],
    related: [{ label: 'Ospite A', href: '/artists/ospite-a' }, { label: 'Residenze', href: '/residencies' }]
  },
  {
    slug: 'arrangiare-per-sottrazione', title: 'Arrangiare per sottrazione', summary: 'Una conversazione immaginaria intorno alla scrittura di un brano.',
    category: 'Artisti', author, date: '2026-11-08', art: 'signal',
    sections: [{ title: 'Attorno alla voce', text: 'Il profilo dimostrativo di Resident B racconta come si decide quali elementi tenere in un arrangiamento, a partire dalle parole e dal ritmo del brano.' }],
    related: [{ label: 'Resident B', href: '/artists/resident-b' }]
  },
  {
    slug: 'ascoltare-insieme', title: 'Ascoltare insieme', summary: 'Come potrebbe funzionare un ascolto aperto in sala.',
    category: 'Scena ed eventi', author, date: '2026-11-04', art: 'grid',
    sections: [{ title: 'Un formato da provare', text: 'L’ipotesi alterna ascolti brevi e domande sul processo creativo. È un esempio di format editoriale e culturale, con programma e data ancora da definire.' }],
    related: [{ label: 'Ascolti in sala', href: '/events/ascolti-in-sala' }, { label: 'Muziki Factory e la rete', href: '/about#rete' }]
  }
];

export type DemoEvent = {
  slug: string;
  title: string;
  summary: string;
  status: 'Proposta dimostrativa' | 'Archivio dimostrativo';
  timing: string;
  space: string;
  programme: string[];
  related: Link[];
};

export const events: DemoEvent[] = [
  {
    slug: 'ascolti-in-sala', title: 'Ascolti in sala', status: 'Proposta dimostrativa', timing: 'Data da definire',
    summary: 'Un incontro per ascoltare brani in lavorazione e parlare delle scelte di produzione.',
    space: 'Sala d’ascolto · spazio ipotizzato',
    programme: ['Ascolto di tre brani in lavorazione', 'Conversazione con artisti e producer', 'Domande dal pubblico'],
    related: [{ label: 'Ascoltare insieme', href: '/magazine/ascoltare-insieme' }]
  },
  {
    slug: 'studio-aperto', title: 'Studio aperto', status: 'Archivio dimostrativo', timing: 'Esempio di scheda d’archivio',
    summary: 'Un possibile racconto di una sessione dal vivo, con riprese e ascolto condiviso.',
    space: 'Studio di registrazione · spazio illustrativo',
    programme: ['Introduzione al progetto', 'Due brani in presa diretta', 'Ascolto delle take registrate'],
    related: [{ label: 'Foto, video e live session', href: '/services/foto-video-live-session' }]
  }
];

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}
