import { vinylManufacturer } from '$lib/demo/places';
import type { HomeImage } from '$lib/home/media';
import type { ProductionId } from '$lib/productions/catalog';

type ProductionSpace = {
  id: string;
  title: string;
  summary: string;
  description: string;
  people: readonly string[];
  productions: readonly ProductionId[];
  groups?: readonly { id: string; title: string; items: readonly string[] }[];
  uses?: readonly string[];
  photos: readonly (HomeImage | undefined)[];
  homePhoto?: HomeImage;
};

export const videoDesign: ProductionSpace = {
  id: 'studio-video-grafica-web',
  title: 'Studio video, grafica e web',
  summary: 'Produzione audiovisiva, identità visiva e progettazione digitale per i progetti musicali.',
  description: 'Uno spazio dedicato alla produzione audiovisiva, alla comunicazione visiva e alla progettazione digitale, in cui le competenze di Replay Filmmaker e Micol Salomone si incontrano per sviluppare immagini, video, identità visive ed esperienze digitali.',
  people: ['jacopo-mancini', 'micol-salomone', 'nicholas-rutigliano'],
  productions: ['audiovisivo'],
  groups: [
    { id: 'photo-video', title: 'Foto e video', items: ['Fotografia e shooting', 'Concept e regia', 'Riprese', 'Montaggio e post-produzione'] },
    { id: 'visual-design', title: 'Grafica e identità visiva', items: ['Visual design', 'Progettazione grafica', 'Identità visiva', 'Comunicazione visiva'] },
    { id: 'digital-design', title: 'Web e digital design', items: ['UI design', 'UX design', 'Progettazione di siti web', 'Progettazione di interfacce per applicazioni', 'Accessibilità digitale'] }
  ],
  photos: [undefined, undefined]
};

export const technicalArea: ProductionSpace = {
  id: 'area-tecnica-multifunzione',
  title: 'Area tecnica multifunzione',
  summary: 'Uno spazio per performance, teatro, eventi e produzioni audiovisive.',
  description: 'Un ambiente versatile, pensato per accogliere differenti configurazioni di lavoro, dalla preparazione di una performance alla realizzazione di contenuti audiovisivi e progetti culturali.',
  people: [],
  productions: ['audiovisivo', 'evento'],
  uses: ['Teatro', 'Eventi', 'Performance', 'Shooting fotografici', 'Produzioni video', 'Live session', 'Podcast'],
  photos: [undefined, undefined, undefined]
};

export const sceneryWorkshop: ProductionSpace = {
  id: 'laboratorio-falegnameria-scenografia',
  title: 'Laboratorio di falegnameria e scenografia',
  summary: 'Un laboratorio per realizzare elementi scenici e allestimenti.',
  description: 'Uno spazio di lavoro dedicato alla realizzazione di elementi scenici e allestimenti, che mette in relazione progettazione, materiali e produzione culturale.',
  people: ['luca-giordano'],
  productions: ['evento', 'audiovisivo'],
  photos: [undefined, undefined]
};

export const productionSpaceDetails = [videoDesign, technicalArea, sceneryWorkshop];

export const otherProductionSpaces: readonly Pick<ProductionSpace, 'id' | 'title' | 'summary' | 'homePhoto'>[] = [
  ...productionSpaceDetails,
  vinylManufacturer
];

export function spaceHref({ id }: Pick<ProductionSpace, 'id'>) {
  return '/studios#' + id;
}
