import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { events } from '$lib/demo/content';

export const load: PageLoad = ({ params }) => {
  const event = events.find((entry) => entry.slug === params.slug);
  if (!event) error(404, 'Evento non trovato');

  return { event };
};
