import type { PageLoad } from './$types';
import { getChoice } from '$lib/contact/choices';
import { contactPrefill } from '$lib/contact/paths';

export const load: PageLoad = ({ url }) => ({
  kind: getChoice(url.searchParams.get('richiesta'))?.id,
  prefill: contactPrefill(url.searchParams)
});
