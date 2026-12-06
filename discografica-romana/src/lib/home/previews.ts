import type { HomeImage } from './media';
import type { Link } from '$lib/demo/content';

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
  byline?: string;
} & ({ href: string; platforms?: never } | { href?: never; platforms: readonly Link[] });

type EventPreview = Preview & {
  status: 'Futuro' | 'Passato';
  date: string;
  place: string;
  summary: string;
};

// Each null entry reserves a preview until the team has validated the content.
export const projectPreviews: readonly (ProjectPreview | null)[] = [null, null];
export const memoriter: Extract<MagazinePreview, { platforms: readonly Link[] }> = {
  title: 'Memoriter',
  format: 'Podcast',
  byline: 'Enisslab e Muziki Factory',
  platforms: [
    { label: 'Instagram', href: 'https://www.instagram.com/memoriter_13/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@Memoriter_13/videos' },
    { label: 'SoundCloud', href: 'https://soundcloud.com/memoriter-13' }
  ]
};

export const magazinePreviews: readonly (MagazinePreview | null)[] = [
  memoriter,
  null,
  null
];
export const eventPreviews: readonly (EventPreview | null)[] = [null, null];
