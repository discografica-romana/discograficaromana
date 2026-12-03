import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const { method } = event.request;
	const response = method === 'GET' || method === 'HEAD'
		? await resolve(event)
		: new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
	const headers = new Headers(response.headers);
	headers.set('X-Robots-Tag', 'noindex');
	headers.set('Cache-Control', 'no-store');
	return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};
