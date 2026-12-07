import type { LayoutServerLoad } from './$types';

// Use the same reference on the server and during hydration.
export const load: LayoutServerLoad = () => ({ eventReferenceTime: Date.now() });
