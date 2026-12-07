import { error, redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { publishedEvents, retiredEventSlugs } from '$lib/events/catalog';

export const load: PageLoad = ({ params }) => {
  const event = publishedEvents.find((entry) => entry.slug === params.slug);
  if (event) return { event };
  if (retiredEventSlugs.includes(params.slug)) redirect(301, '/events');
  error(404, 'Evento non trovato');
};
