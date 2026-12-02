import type { PageLoad } from './$types';
import { getChoice } from '$lib/contact/choices';

export const load: PageLoad = ({ url }) => ({
  kind: getChoice(url.searchParams.get('richiesta'))?.id
});
