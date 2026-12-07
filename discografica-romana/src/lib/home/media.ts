import type { project } from '$lib/productions/catalog';
import type { MusicStudioId } from '$lib/productions/studios';

export type HomeImage = {
  src: string;
  alt: string;
  position?: string;
  caption?: string;
  credit?: string;
};

export const productionPhotos: Partial<Record<typeof project.id, HomeImage>> = {};
export const studioPhotos: Partial<Record<MusicStudioId, HomeImage>> = {};
