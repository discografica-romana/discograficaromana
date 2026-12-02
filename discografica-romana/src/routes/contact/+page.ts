import type { PageLoad } from './$types';
import { getChoice } from '$lib/contact/choices';
import { studioPrefill } from '$lib/contact/studios';

export const load: PageLoad = ({ url }) => ({
  kind: getChoice(url.searchParams.get('richiesta'))?.id,
  prefill: studioPrefill(url.searchParams)
});
