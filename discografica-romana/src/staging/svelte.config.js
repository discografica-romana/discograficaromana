import cloudflare from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: cloudflare(),
		env: { publicPrefix: 'STAGING_PUBLIC_' },
		files: {
			appTemplate: '../app.html',
			assets: '.input/static',
			hooks: { server: 'hooks.server' },
			lib: '../lib',
			routes: '.input/routes'
		}
	}
};

export default config;
