import type { ChoiceId } from '$lib/contact/choices';
import { ctrlZ, host, mzk, replayFilmmaker, spaceCadets, vinylManufacturer } from '$lib/demo/places';
import type { HomeImage } from '$lib/home/media';
import { homeStudios } from './studios';

type Editorial = { title: string; text: string; photo?: HomeImage; activities?: readonly { label: string; area: ProductionId }[] };

export type ProductionId = Extract<ChoiceId, 'progetto-musicale' | 'produzione' | 'residenza' | 'vinile' | 'audiovisivo' | 'uscita' | 'evento'>;

export type Production = {
  id: ProductionId;
  href: string;
  label: string;
  intro: string;
  introDetails?: readonly string[];
  action: string;
  heroPhoto?: HomeImage;
  preview?: { summary: string; description: string; topics: readonly string[]; network: string; photo?: HomeImage };
  sectionPhotoRatio?: '4/3' | '16/9';
  sections: readonly Editorial[];
  related: readonly ProductionId[];
};

export const productionsIntro: { lead: string; details: readonly string[]; photo?: HomeImage } = {
  lead: "Spazi, strumenti e competenze per dare forma ai progetti musicali.",
  details: [
    "Discografica Romana mette in relazione artisti, studi e professionisti per sviluppare percorsi produttivi e realizzare singole lavorazioni.",
    "Ci rivolgiamo ad artisti, etichette, management e realtà culturali, costruendo collaborazioni a partire dalle esigenze di ciascun progetto."
  ]
};

export const projectPreview: { paragraphs: readonly string[]; photo?: HomeImage } = {
  paragraphs: [
    "Ogni progetto ha un punto di partenza diverso.",
    "Che tu abbia un'idea da sviluppare, dei brani da registrare o un disco da pubblicare, possiamo individuare insieme le attività, gli spazi e le competenze necessari per realizzarlo.",
    "Un percorso costruito intorno alle tue esigenze, nel rispetto della tua identità artistica e delle collaborazioni che hai già avviato."
  ]
};
export const productionSpaces: { photo?: HomeImage } = {};

type ProductionArea = Production & { preview: NonNullable<Production['preview']> };

export const [project, music, residencies, vinyl, audiovisual, release, culturalEvents]:
  [Production, ProductionArea, ProductionArea, ProductionArea, ProductionArea, ProductionArea, ProductionArea] = [
  {
    id: "progetto-musicale", href: "/services/project-development",
    label: "Sviluppo del progetto musicale",
    intro: "Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze.",
    action: "Raccontaci il tuo progetto",
    sections: [
      { title: "Ho delle idee musicali da sviluppare", text: "Partire da una residenza per dedicarsi alla scrittura e affiancarle un lavoro di arrangiamento e produzione musicale.", activities: [
        { label: "Residenze artistiche", area: "residenza" }, { label: "Arrangiamento e produzione musicale", area: "produzione" }
      ] },
      { title: "Ho registrato un disco", text: "Lavorare al mix e al mastering delle registrazioni, valutando anche un'edizione in vinile e la distribuzione.", activities: [
        { label: "Mix e mastering", area: "produzione" }, { label: "Produzione vinile", area: "vinile" }, { label: "Distribuzione e pubblicazione", area: "uscita" }
      ] },
      { title: "Sto preparando un'uscita", text: "Sviluppare l'identità visiva e il video del progetto e immaginarne una presentazione live.", activities: [
        { label: "Foto, video e identità visiva", area: "audiovisivo" }, { label: "Presentazione live", area: "evento" }
      ] },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "produzione", href: "/services/produzione-musicale",
    label: "Produzione musicale",
    intro: "Dalla prima idea all'ultima frequenza. Mettiamo in relazione spazi, strumenti e competenze per accompagnare la tua musica nelle diverse fasi della produzione.",
    action: "Raccontaci il tuo progetto",
    preview: {
      summary: "Dalla scrittura alla finalizzazione del suono.",
      description: "Puoi partire da un'idea, da una demo o da registrazioni già realizzate. Il percorso può comprendere scrittura e arrangiamento, produzione, registrazione, editing, mix e mastering.",
      topics: ["Scrittura e arrangiamento.", "Produzione e sound design.", "Registrazione ed editing.", "Mix e mastering."],
      network: homeStudios.map((studio) => studio.title).join(', ') + '.'
    },
    sections: [
      { title: "Scrittura e arrangiamento", text: "Sviluppo delle idee musicali e degli arrangiamenti." },
      { title: "Preproduzione", text: "Definizione del suono e preparazione del materiale." },
      { title: "Produzione e sound design", text: "Ricerca sonora, sintesi e costruzione del progetto." },
      { title: "Registrazione", text: "Ripresa di strumenti e voci." },
      { title: "Editing", text: "Preparazione e lavorazione delle tracce." },
      { title: "Mix", text: "Elaborazione e bilanciamento del materiale registrato." },
      { title: "Mastering", text: "Finalizzazione in funzione delle destinazioni." },
    ],
    related: ["residenza","vinile"]
  },
  {
    id: "residenza", href: "/residencies",
    label: "Residenze artistiche",
    intro: "Una residenza è un tempo dedicato alla musica.",
    introDetails: [
      "Un'occasione per allontanarsi dalla quotidianità, concentrarsi sul proprio progetto, sperimentare e confrontarsi con altri artisti e professionisti.",
      "Negli spazi di Muziki Factory puoi sviluppare nuove idee, lavorare alla preproduzione di un disco, registrare o preparare un progetto live, individuando gli ambienti e le competenze più adatti al tuo percorso."
    ],
    action: "Organizza la tua residenza",
    preview: {
      summary: "Tempo, spazio e risorse da dedicare al proprio progetto.",
      description: "Obiettivi artistici, durata, spazi e supporto professionale definiscono la tua residenza. Il primo passo è raccontare il progetto e le risorse che ti servono.",
      topics: ["Scrittura e sperimentazione.", "Preproduzione e registrazione.", "Preparazione del live.", "Spazi e supporto professionale."],
      network: host.title + " e professionalità del collettivo."
    },
    sections: [
      { title: "Lavorare in autonomia", text: "Accedere agli spazi e alla strumentazione per sviluppare il proprio progetto in maniera indipendente." },
      { title: "Lavorare insieme", text: "Coinvolgere le competenze del collettivo nelle attività artistiche e produttive secondo le esigenze del progetto." },
    ],
    related: ["produzione","progetto-musicale"]
  },
  {
    id: "vinile", href: "/services/vinile",
    label: "Produzione vinile",
    intro: "Dal suono al supporto, ogni disco racconta una scelta artistica. Realizza il tuo vinile attraverso le competenze e le risorse della rete di Discografica Romana.",
    action: "Configura il tuo vinile",
    preview: {
      summary: "Dalla preparazione dell'audio alla realizzazione del disco.",
      description: "Audio, formato, tiratura, grafiche e confezione contribuiscono alla realizzazione del disco. Raccogliamo le tue esigenze per valutare insieme le possibilità produttive.",
      topics: ["Preparazione dei master.", "Formato e tiratura.", "Produzione fisica.", "Grafiche e confezione."],
      network: vinylManufacturer.title + " e competenze complementari della rete."
    },
    sectionPhotoRatio: '4/3',
    sections: [
      { title: "Preparazione audio", text: "Valutazione dei master, delle durate e delle caratteristiche del materiale sonoro." },
      { title: "Definizione dell'edizione", text: "Formato, tiratura, colore e caratteristiche del supporto." },
      { title: "Produzione", text: "Realizzazione fisica del disco attraverso la rete produttiva." },
      { title: "Grafica e confezione", text: "Copertina, materiali grafici e confezionamento dell'edizione." },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "audiovisivo", href: "/services/foto-video-live-session",
    label: "Foto, video e live session",
    intro: "Ogni progetto ha qualcosa da raccontare. Costruiamo immagini, contenuti e narrazioni visive attraverso l'incontro tra musica, fotografia e filmmaking.",
    action: "Raccontaci la tua idea",
    preview: {
      summary: "Tradurre l'identità musicale in un racconto visivo.",
      description: "Videoclip, fotografia, live session e altri contenuti possono nascere da un'idea definita o da un concept da costruire insieme. La richiesta aiuta a mettere a fuoco obiettivi, formati e produzione.",
      topics: ["Concept e regia.", "Fotografia e videoclip.", "Live session.", "Montaggio e post-produzione.", "Grafica e identità visiva.", "Web e digital design."],
      network: replayFilmmaker.title + " e competenze audiovisive, grafiche e digitali del collettivo."
    },
    sectionPhotoRatio: '16/9',
    sections: [
      { title: "Fotografia", text: "Ritratti, shooting e immagini per i progetti musicali." },
      { title: "Videoclip", text: "Concept, regia, riprese e montaggio." },
      { title: "Live session", text: "Documentazione audiovisiva delle performance musicali." },
      { title: "Contenuti editoriali", text: "Interviste, documentari, podcast e racconto dei processi creativi." },
      { title: "Grafica e identità visiva", text: "Visual design, progettazione grafica e comunicazione visiva a complemento delle immagini e dei video di un progetto musicale." },
      { title: "Web e digital design", text: "Progettazione UI/UX per siti web e interfacce di applicazioni, con attenzione all'accessibilità digitale." },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "uscita", href: "/services/distribuzione-uscita",
    label: "Distribuzione e pubblicazione",
    intro: "Ogni uscita è l'inizio di un nuovo percorso. Dalla preparazione dei materiali alla pubblicazione, individuiamo insieme le risorse e le competenze necessarie per portare la tua musica al pubblico.",
    action: "Prepara la tua uscita",
    preview: {
      summary: "Preparare e accompagnare l'uscita di un progetto musicale.",
      description: "Partiamo dallo stato del progetto, dai materiali disponibili e dalle attività richieste per valutare distribuzione, preparazione dell'uscita e coordinamento delle competenze.",
      topics: ["Materiali e metadati.", "Distribuzione fisica e digitale.", "Pianificazione dell'uscita.", "Contenuti e comunicazione."],
      network: spaceCadets.title + " per la distribuzione fisica. " + mzk.title + " per eventuali collaborazioni discografiche ed editoriali."
    },
    sections: [
      { title: "Preparazione dell'uscita", text: "Master, materiali grafici e metadati." },
      { title: "Distribuzione fisica", text: "Possibilità attraverso " + spaceCadets.title + "." },
      { title: "Distribuzione digitale", text: "Individuazione delle modalità e delle risorse disponibili." },
      { title: "Identità discografica", text: "Valutazione delle eventuali collaborazioni con etichette." },
      { title: "Comunicazione", text: "Organizzazione dei contenuti e delle attività di presentazione." },
    ],
    related: ["vinile","audiovisivo"]
  },
  {
    id: "evento", href: "/services/eventi-progetti-culturali",
    label: "Eventi e progetti culturali",
    intro: "La musica prende vita attraverso gli incontri. Mettiamo in relazione artisti, professionisti, spazi e idee per sviluppare eventi e progetti culturali.",
    action: "Progettiamo il tuo evento",
    preview: {
      summary: "Creare occasioni di incontro attraverso la musica.",
      description: "Raccontaci formato, obiettivi, pubblico e stato di avanzamento. Valuteremo il contributo di Discografica Romana alla progettazione, alla produzione o a specifiche attività.",
      topics: ["Progettazione culturale.", "Programmazione artistica.", "Produzione tecnica.", "Live e attività partecipative."],
      network: ctrlZ.title + " e competenze tecniche, audiovisive e scenografiche del collettivo."
    },
    sections: [
      { title: "Progettazione", text: "Concept e obiettivi culturali." },
      { title: "Programmazione artistica", text: "Artisti, performance, attività teatrali e contenuti." },
      { title: "Produzione tecnica", text: "Suono, spazi e risorse tecniche." },
      { title: "Scenografia", text: "Elementi scenici, allestimenti e organizzazione degli ambienti." },
      { title: "Documentazione", text: "Fotografia, video e racconto dell'evento." },
      { title: "Partecipazione", text: "Jam, incontri e attività collettive." },
    ],
    related: ["audiovisivo","progetto-musicale"]
  }
];

export const productionAreas = [music, residencies, vinyl, audiovisual, release, culturalEvents];
export const productions = [project, ...productionAreas];
export const productionById: Record<ProductionId, Production> = {
  'progetto-musicale': project,
  produzione: music,
  residenza: residencies,
  vinile: vinyl,
  audiovisivo: audiovisual,
  uscita: release,
  evento: culturalEvents
};
