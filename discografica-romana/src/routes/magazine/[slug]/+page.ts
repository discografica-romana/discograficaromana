import { error, redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { articles, retiredSlugs } from '$lib/magazine/content';

export const load: PageLoad = ({ params }) => {
  const article = articles.find((entry) => entry.slug === params.slug);
  if (article) return { article };
  if (retiredSlugs.has(params.slug)) redirect(301, '/magazine');
  error(404, 'Articolo non trovato');
};
