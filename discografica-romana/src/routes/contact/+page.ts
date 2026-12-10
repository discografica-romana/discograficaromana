import type { PageLoad } from './$types';
import { resolvePublicEntry } from '$lib/contact/public/entry';

export const load: PageLoad = ({ url }) => ({
  entry: resolvePublicEntry(url)
});
