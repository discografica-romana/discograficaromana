import type { Link } from '$lib/demo/profiles';
import type { HomeImage } from '$lib/home/media';

export const categories = {
  'inside-dr': 'Dentro DR',
  residencies: 'Residenze',
  artists: 'Artisti',
  gear: 'Gear',
  releases: 'Uscite',
  scene: 'Scena ed eventi'
} as const;

export const formats = { article: 'Articolo', podcast: 'Podcast' } as const;

export type Category = keyof typeof categories;
type Format = keyof typeof formats;

type EditorialImage = {
  ratio: '1/1' | '3/4' | '4/3' | '16/9';
  image?: HomeImage;
};

type Block =
  | { kind: 'text'; title: string; paragraphs: string[] }
  | { kind: 'image'; media: EditorialImage }
  | { kind: 'pair'; media: [EditorialImage, EditorialImage] }
  | { kind: 'credits'; entries: readonly { label: string; value: string }[] }
  | { kind: 'links'; links: readonly Link[] };

export type Article = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  format: Format;
  author?: string;
  date?: string;
  cover: EditorialImage;
  body: Block[];
  related: Link[];
};

export const memoriterPlatforms = {
  youtube: { label: 'YouTube', href: 'https://www.youtube.com/@Memoriter_13/videos' },
  soundcloud: { label: 'SoundCloud', href: 'https://soundcloud.com/memoriter-13' },
  instagram: { label: 'Instagram', href: 'https://www.instagram.com/memoriter_13/' }
} satisfies Record<string, Link>;

export const featuredSlug = 'memoriter';
export const memoriterSummary = 'Un viaggio musicale personale attraverso dieci tracce, alla scoperta dei ricordi, delle emozioni e delle esperienze che abitano la nostra memoria.';
export const memoriterProducers = 'Enisslab e Muziki Factory';

export const articles: Article[] = [
  {
    slug: featuredSlug,
    category: 'inside-dr',
    format: 'podcast',
    title: 'Memoriter: conversazioni tra linguaggi artistici',
    summary: memoriterSummary,
    cover: { ratio: '1/1' },
    body: [
      {
        kind: 'text',
        title: 'Il progetto',
        paragraphs: [
          'Scrive Stephen King: “Nulla apre gli occhi della memoria come una canzone.”',
          'Per noi tutti il senso dell’udito è legato ai ricordi e la musica è un tassello essenziale della memoria.',
          'La psicologia musicale ci spiega che la musica tende ad accompagnare numerosi eventi rilevanti della nostra vita; certi suoni e melodie definiscono una o più emozioni, che ci permettono di tornare indietro nel tempo con estrema precisione.',
          'È un legame intimo quello che ci unisce alla musica, numerosi momenti, fasi e periodi chiave della nostra esistenza sono collegati a essa; per questo motivo, alcuni brani scandiscono vere e proprie fasi della nostra identità e della nostra memoria autobiografica.',
          'L’idea di Memoriter è quella di creare un viaggio musicale personale attraverso dieci tracce che la persona intervistata sceglierà, per portare alla luce ricordi, confidenze, emozioni e tutto quello che abita la nostra memoria.',
        ]
      },
      {
        kind: 'credits',
        entries: [
          { label: 'Creato e condotto da', value: 'Barbara Cavalier' },
          { label: 'Nato al', value: 'Fanfulla' },
          { label: 'Prodotto da', value: memoriterProducers },
          { label: 'Registrato presso', value: 'Muziki Factory' },
          { label: 'Logo e grafiche', value: 'Olivia Spadolini' },
        ]
      },
      { kind: 'image', media: { ratio: '16/9' } },
      {
        kind: 'text',
        title: 'Guarda e ascolta',
        paragraphs: ['Le interviste sono disponibili sui canali YouTube e SoundCloud del progetto. Su Instagram puoi seguire le sue attività e gli aggiornamenti.']
      },
      { kind: 'links', links: Object.values(memoriterPlatforms) }
    ],
    related: [{ label: 'La discografica', href: '/about' }]
  },
  {
    slug: 'artisti-resident',
    category: 'artists',
    format: 'article',
    title: 'Artisti resident: una relazione, percorsi indipendenti',
    summary: 'Cosa significa sviluppare una relazione continuativa con Discografica Romana, mantenendo la propria identità e le proprie collaborazioni.',
    cover: { ratio: '3/4' },
    body: [
      {
        kind: 'text',
        title: 'Una relazione continuativa',
        paragraphs: ['Gli artisti resident sviluppano una relazione continuativa con gli spazi e le attività del collettivo, attraverso occasioni di ricerca, sperimentazione e produzione.']
      },
      { kind: 'image', media: { ratio: '3/4' } },
      {
        kind: 'text',
        title: 'Autonomia e appartenenze',
        paragraphs: ['Questa relazione rispetta l’autonomia artistica e le appartenenze professionali e discografiche di ciascun progetto, senza implicare di per sé rapporti di rappresentanza o vincoli di esclusività.']
      }
    ],
    related: [{ label: 'Artisti', href: '/artists' }, { label: 'La discografica', href: '/about' }]
  },
  {
    slug: 'residenze',
    category: 'residencies',
    format: 'article',
    title: 'Residenze: tempo e spazio per un progetto',
    summary: 'Un periodo dedicato alla ricerca e alla produzione musicale, costruito intorno alle esigenze del progetto.',
    cover: { ratio: '4/3' },
    body: [
      {
        kind: 'text',
        title: 'Un periodo di lavoro condiviso',
        paragraphs: ['Una residenza permette di dedicare un periodo a un progetto musicale, mettendo in relazione persone, spazi e attività. Il percorso si costruisce a partire da ciò che si vuole sviluppare.']
      },
      { kind: 'image', media: { ratio: '16/9' } },
      {
        kind: 'text',
        title: 'Un percorso da definire insieme',
        paragraphs: ['Durata, ambienti di lavoro ed eventuale supporto alla produzione dipendono dalle esigenze del progetto. La richiesta di residenza aiuta a raccogliere un primo brief artistico e logistico.']
      }
    ],
    related: [{ label: 'Residenze', href: '/residencies' }, { label: 'Spazi', href: '/studios' }]
  },
  {
    slug: 'dentro-gli-spazi',
    category: 'inside-dr',
    format: 'article',
    title: 'Dentro gli spazi di Discografica Romana',
    summary: 'Luoghi e competenze differenti si incontrano nel lavoro del collettivo, dagli studi alla produzione del vinile.',
    cover: { ratio: '16/9' },
    body: [
      {
        kind: 'text',
        title: 'Muziki Factory',
        paragraphs: ['Muziki Factory è lo spazio di Formello che ospita parte delle attività e degli studi di Discografica Romana.']
      },
      {
        kind: 'text',
        title: 'Una rete di realtà',
        paragraphs: ['Bimbo Records, Enisslab e Quiet Chaos Studio contribuiscono al lavoro sulla produzione musicale. AFG si trova accanto al Muziki ed è una realtà dedicata alla produzione del vinile.']
      },
      { kind: 'pair', media: [{ ratio: '4/3' }, { ratio: '4/3' }] }
    ],
    related: [
      { label: 'Spazi', href: '/studios' },
      { label: 'Produzione musicale', href: '/services/produzione-musicale' },
      { label: 'Vinile', href: '/services/vinile' }
    ]
  }
];

export const retiredSlugs = new Set([
  'diario-di-una-sessione',
  'una-catena-per-la-voce',
  'mappe-di-ascolto',
  'tre-giorni-in-studio',
  'arrangiare-per-sottrazione',
  'ascoltare-insieme'
]);
