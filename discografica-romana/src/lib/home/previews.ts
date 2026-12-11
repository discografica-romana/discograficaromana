import type { HomeImage } from './media';
import type { Link } from '$lib/demo/content';
import { memoriterPlatforms, memoriterProducers, memoriterSummary } from '$lib/magazine/content';

type Preview = {
  title: string;
  image?: HomeImage;
  href?: string;
};

type ProjectPreview = Preview & {
  participant: string;
  collaboration: string;
  summary: string;
};

type MagazinePreview = Preview & {
  category?: string;
  format: 'Articolo' | 'Intervista' | 'Podcast' | 'Audiovisivo';
  date?: string;
  summary?: string;
  producers?: string;
} & ({ href: string; platforms?: never } | { href?: never; platforms: readonly Link[] });

// Each null entry reserves a preview until the team has validated the content.
export const projectPreviews: readonly (ProjectPreview | null)[] = [null, null];
export const memoriter: Extract<MagazinePreview, { platforms: readonly Link[] }> = {
  title: 'Memoriter',
  format: 'Podcast',
  summary: memoriterSummary,
  producers: memoriterProducers,
  platforms: [
    memoriterPlatforms.instagram,
    memoriterPlatforms.youtube,
    memoriterPlatforms.soundcloud
  ]
};

export const magazinePreviews: readonly (MagazinePreview | null)[] = [
  memoriter,
  null,
  null
];
