import { access, copyFile, lstat, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const stage = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const input = resolve(stage, '.input');
const appRoutes = resolve(stage, '../routes');
const appStatic = resolve(stage, '../../static');

const pages = [
	'', 'about', 'artists', 'artists/[slug]', 'services', 'services/[slug]',
	'residencies', 'studios', 'magazine', 'magazine/[slug]', 'events', 'events/[slug]', 'contact'
];
const loaders = ['artists/[slug]', 'services/[slug]', 'magazine/[slug]', 'events/[slug]', 'contact'];
const publicAssets = ['images/logo.png', 'images/hero-poster.jpg', 'fonts/AMTripoli-Regular.woff'];
const stagingAssets = ['robots.txt', 'fonts/OFL-Barlow-Condensed.txt'];

// Recreate the allowlisted inputs so removed routes and assets cannot survive a rebuild.
const previous = await lstat(input).catch((error) => {
	if (error.code !== 'ENOENT') throw error;
});
if (previous) {
	if (!previous.isDirectory() || await realpath(input) !== input) {
		throw new Error(`Unexpected staging input directory: ${input}`);
	}
	await rm(input, { recursive: true });
}

const routes = join(input, 'routes');

function importPath(target, source) {
	return relative(dirname(target), source).split(sep).join('/');
}

async function forwardComponent(target, source) {
	await access(source);
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, `<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Component from '${importPath(target, source)}';
	let props: ComponentProps<typeof Component> = $props();
</script>

<Component {...props} />
`);
}

for (const page of pages) {
	await forwardComponent(join(routes, page, '+page.svelte'), join(appRoutes, page, '+page.svelte'));
}
for (const page of loaders) {
	const target = join(routes, page, '+page.ts');
	await writeFile(target, `export { load } from '${importPath(target, join(appRoutes, page, '+page'))}';\n`);
}
const eventsLayout = join(routes, 'events', '+layout.server.ts');
await writeFile(eventsLayout, `export { load } from '${importPath(eventsLayout, join(appRoutes, 'events', '+layout.server'))}';\n`);
await writeFile(join(routes, '+layout.svelte'), `<script lang="ts">
	import StageLayout from '../../StageLayout.svelte';
	let { children } = $props();
</script>

<StageLayout>{@render children()}</StageLayout>
`);
await forwardComponent(join(routes, '+error.svelte'), join(appRoutes, '+error.svelte'));

for (const [source, files] of [[appStatic, publicAssets], [join(stage, 'static'), stagingAssets]]) {
	for (const file of files) {
		const target = join(input, 'static', file);
		await mkdir(dirname(target), { recursive: true });
		await copyFile(join(source, file), target);
	}
}
