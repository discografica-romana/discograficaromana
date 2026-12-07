import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { artists } from '$lib/demo/content';
import { articles } from '$lib/magazine/content';

export const load: PageLoad = ({ params }) => {
  const artist = artists.find((entry) => entry.slug === params.slug);
  if (!artist) error(404, 'Artista non trovato');

  const artistHref = '/artists/' + artist.slug;
  const related = articles
    .filter((article) => article.related.some((link) => link.href === artistHref))
    .map((article) => ({ label: article.title, href: '/magazine/' + article.slug }));

  return { artist, related };
};
