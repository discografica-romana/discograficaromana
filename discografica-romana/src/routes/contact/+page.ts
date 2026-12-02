import type { PageLoad } from './$types';
import { readRequestKind } from '$lib/demo/requests';

export const load: PageLoad = ({ url }) => ({
  kind: readRequestKind(url.searchParams.get('richiesta'))
});
