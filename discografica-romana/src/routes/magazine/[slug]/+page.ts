import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { articles } from '$lib/demo/content';

export const load: PageLoad = ({ params }) => {
  const article = articles.find((entry) => entry.slug === params.slug);
  if (!article) error(404, 'Articolo non trovato');

  return { article };
};
