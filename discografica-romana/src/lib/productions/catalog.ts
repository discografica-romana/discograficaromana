import type { ChoiceId } from '$lib/contact/choices';

export type Photo = { src: string; alt: string; credit?: string };
type Editorial = { title: string; text: string };

type ProductionId = Extract<ChoiceId, 'progetto-musicale' | 'produzione' | 'residenza' | 'vinile' | 'audiovisivo' | 'uscita' | 'evento'>;

export type Production = {
  id: ProductionId;
  href: string;
  label: string;
  title: string;
  intro: string;
  action: string;
  heroPhoto?: Photo;
  preview?: { summary: string; description: string; topics: readonly string[]; photo?: Photo };
  sections: readonly Editorial[];
  related: readonly ProductionId[];
};

export const productionsIntro: { text: string; photo?: Photo } = {
  text: "Spazi, strumenti e competenze per dare forma alla tua musica. Dallo sviluppo del progetto alle singole lavorazioni, costruiamo insieme il percorso di cui hai bisogno."
};

export const requestIntro = "Raccontaci il punto da cui parti, le attività che ti interessano e le eventuali esigenze di tempo. Queste informazioni ci aiutano a costruire un primo confronto sul progetto.";

type ProductionArea = Production & { preview: NonNullable<Production['preview']> };

export const [project, music, residencies, vinyl, audiovisual, ...otherAreas]:
  [Production, ProductionArea, ProductionArea, ProductionArea, ProductionArea, ...ProductionArea[]] = [
  {
    id: "progetto-musicale", href: "/services/project-development",
    label: "Sviluppo del progetto musicale", title: "Sviluppa il tuo progetto musicale.",
    intro: "Ogni progetto ha un punto di partenza diverso. Raccontaci il tuo: possiamo costruire insieme un percorso che metta in relazione artisti, spazi, strumenti e competenze.",
    action: "Raccontaci il tuo progetto",
    sections: [
      { title: "Il punto di partenza", text: "Un'idea, una demo, un insieme di registrazioni o un'uscita da preparare: partiamo dallo stato reale del progetto." },
      { title: "Le competenze da coinvolgere", text: "Produzione, contenuti visivi, supporti fisici, pubblicazione e live possono entrare nello stesso percorso in funzione degli obiettivi." },
      { title: "Il primo confronto", text: "Raccontaci cosa vuoi ottenere e quali aspetti vuoi sviluppare insieme. Il confronto serve a individuare attività e interlocutori." },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "produzione", href: "/services/produzione-musicale",
    label: "Produzione musicale", title: "Dai forma al tuo suono.",
    intro: "Dalla prima idea all'ultima frequenza. Mettiamo in relazione spazi, strumenti e competenze per accompagnare la tua musica nelle diverse fasi della produzione.",
    action: "Raccontaci il tuo progetto",
    preview: {
      summary: "Dalla scrittura al master, individua le lavorazioni di cui hai bisogno.",
      description: "Puoi partire da un'idea, da una demo o da registrazioni già realizzate. Il percorso può comprendere scrittura e arrangiamento, produzione, registrazione, editing, mix e mastering.",
      topics: ["Scrittura e produzione","Registrazione ed editing","Mix e mastering"]
    },
    sections: [
      { title: "Scrittura, arrangiamento e produzione", text: "Mettere a fuoco i brani, gli arrangiamenti e le scelte sonore, partendo dalle idee e dai materiali disponibili." },
      { title: "Registrazione ed editing", text: "Individuare gli spazi, le risorse e le lavorazioni utili alla registrazione o alla preparazione delle tracce già realizzate." },
      { title: "Mix e mastering", text: "Definire le lavorazioni di finalizzazione in base allo stato delle tracce e alle destinazioni previste per la musica." },
    ],
    related: ["residenza","vinile"]
  },
  {
    id: "residenza", href: "/residencies",
    label: "Residenze artistiche", title: "Dai tempo e spazio alla tua musica.",
    intro: "Un periodo di lavoro immersivo per sviluppare le tue idee, sperimentare e confrontarti con altri professionisti. Raccontaci il tuo progetto e costruiamo insieme la tua esperienza a Muziki Factory.",
    action: "Organizza la tua residenza",
    preview: {
      summary: "Un periodo di lavoro dedicato alla tua musica, negli spazi di Muziki Factory.",
      description: "Obiettivi artistici, durata, spazi e supporto professionale definiscono la tua residenza. Il primo passo è raccontare il progetto e le risorse che ti servono.",
      topics: ["Progetto e obiettivi","Spazi e strumentazione","Periodo e logistica"]
    },
    sections: [
      { title: "Un periodo dedicato al progetto", text: "La residenza può concentrarsi su scrittura, preproduzione, registrazione, sperimentazione o preparazione del live." },
      { title: "Spazi e risorse", text: "Ambiente, strumentazione e supporto professionale si valutano in relazione agli obiettivi e alle persone coinvolte." },
      { title: "Durata e organizzazione", text: "Periodo, durata, eventuali necessità di alloggio e sopralluogo fanno parte del brief iniziale." },
    ],
    related: ["produzione","progetto-musicale"]
  },
  {
    id: "vinile", href: "/services/vinile",
    label: "Produzione vinile", title: "Dai una forma fisica alla tua musica.",
    intro: "Dal suono al supporto, ogni disco racconta una scelta artistica. Realizza il tuo vinile attraverso le competenze e le risorse della rete di Discografica Romana.",
    action: "Configura il tuo vinile",
    preview: {
      summary: "Dai forma a un'edizione fisica del tuo progetto.",
      description: "Audio, formato, tiratura, grafiche e confezione contribuiscono alla realizzazione del disco. Raccogliamo le tue esigenze per valutare insieme le possibilità produttive.",
      topics: ["Audio per il vinile","Formato e tiratura","Grafiche e confezione"]
    },
    sections: [
      { title: "Preparare l'audio", text: "Lo stato dei master e le durate dei brani aiutano a valutare le esigenze tecniche dell'edizione." },
      { title: "Definire l'edizione", text: "Formato, numero di dischi, tiratura e finitura descrivono il supporto che vorresti realizzare." },
      { title: "Grafiche e confezione", text: "Materiali già pronti o da sviluppare, copertina e confezione completano il progetto del disco." },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "audiovisivo", href: "/services/foto-video-live-session",
    label: "Foto, video e live session", title: "Dai un'immagine al tuo suono.",
    intro: "Ogni progetto ha qualcosa da raccontare. Costruiamo immagini, contenuti e narrazioni visive attraverso l'incontro tra musica, fotografia e filmmaking.",
    action: "Raccontaci la tua idea",
    preview: {
      summary: "Immagini e riprese per raccontare la tua musica.",
      description: "Videoclip, fotografia, live session e altri contenuti possono nascere da un'idea definita o da un concept da costruire insieme. La richiesta aiuta a mettere a fuoco obiettivi, formati e produzione.",
      topics: ["Fotografia e videoclip","Live session","Contenuti e racconto"]
    },
    sections: [
      { title: "Concept e obiettivi", text: "Partiamo da un'idea già definita oppure dagli obiettivi da tradurre in un racconto visivo." },
      { title: "Produzione e riprese", text: "Tipologia di contenuto, location, partecipanti e risorse aiutano a definire il lavoro necessario." },
      { title: "Formati e destinazioni", text: "Le modalità di utilizzo dei contenuti orientano formati, versioni e materiali da preparare." },
    ],
    related: ["produzione","uscita"]
  },
  {
    id: "uscita", href: "/services/distribuzione-uscita",
    label: "Distribuzione e pubblicazione", title: "Porta la tua musica fuori dallo studio.",
    intro: "Ogni uscita è l'inizio di un nuovo percorso. Dalla preparazione dei materiali alla pubblicazione, individuiamo insieme le risorse e le competenze necessarie per portare la tua musica al pubblico.",
    action: "Prepara la tua uscita",
    preview: {
      summary: "Prepara i materiali e il percorso della tua uscita.",
      description: "Partiamo dallo stato del progetto, dai materiali disponibili e dalle attività richieste per valutare distribuzione, preparazione dell'uscita e coordinamento delle competenze.",
      topics: ["Materiali e metadati","Distribuzione","Preparazione dell'uscita"]
    },
    sections: [
      { title: "Materiali e stato del progetto", text: "Audio, grafiche, metadati e situazione della pubblicazione costituiscono il punto di partenza." },
      { title: "Distribuzione e catalogo", text: "Raccontaci se si tratta di una nuova uscita, una riedizione o un catalogo e quale supporto stai cercando." },
      { title: "Preparazione dell'uscita", text: "Calendario, contenuti e competenze da coinvolgere si valutano insieme agli obiettivi della pubblicazione." },
    ],
    related: ["vinile","audiovisivo"]
  },
  {
    id: "evento", href: "/services/eventi-progetti-culturali",
    label: "Eventi e progetti culturali", title: "Creiamo occasioni per incontrarci.",
    intro: "La musica prende vita attraverso gli incontri. Mettiamo in relazione artisti, professionisti, spazi e idee per sviluppare eventi e progetti culturali.",
    action: "Progettiamo il tuo evento",
    preview: {
      summary: "Sviluppa un'iniziativa musicale o culturale con le competenze della rete.",
      description: "Raccontaci formato, obiettivi, pubblico e stato di avanzamento. Valuteremo il contributo di Discografica Romana alla progettazione, alla produzione o a specifiche attività.",
      topics: ["Progettazione","Programma e contenuti","Organizzazione e produzione"]
    },
    sections: [
      { title: "Obiettivi, formato e pubblico", text: "Definiamo il contesto dell'iniziativa: a chi si rivolge, cosa vuole proporre e a che punto si trova." },
      { title: "Programma e risorse", text: "Contenuti, artisti, spazi ed esigenze tecniche aiutano a individuare il contributo richiesto alla rete." },
      { title: "Organizzazione e produzione", text: "Date, luogo, responsabilità già assegnate e budget disponibile orientano il confronto sul progetto." },
    ],
    related: ["audiovisivo","progetto-musicale"]
  }
];

export const productionAreas = [music, residencies, vinyl, audiovisual, ...otherAreas];
export const productions = [project, ...productionAreas];
