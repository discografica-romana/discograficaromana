import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { services } from '$lib/demo/content';

export const load: PageLoad = ({ params }) => {
  const service = services.find((entry) => entry.slug === params.slug);
  if (!service) error(404, 'Produzione non trovata');

  return { service };
};
