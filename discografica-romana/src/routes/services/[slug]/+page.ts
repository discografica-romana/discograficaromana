import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { productions } from '$lib/productions/catalog';

export const load: PageLoad = ({ params }) => {
  const production = productions.find((entry) => entry.href === '/services/' + params.slug);
  if (!production) error(404, 'Produzione non trovata');

  return { production };
};
