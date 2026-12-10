import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const scratch = join(root, '.svelte-kit');
await mkdir(scratch, { recursive: true });
const scratchRoot = await realpath(scratch);
const fixture = await mkdtemp(join(scratchRoot, 'operational-fixture-'));
const origin = 'http://127.0.0.1:4191';

// Mount the old page integration only in this test build. The brief components,
// configuration, validation and shared controls come from the working tree.
const legacyRevision = '9aa7a54';
const integration = [
  'src/routes/contact/+page.ts', 'src/routes/contact/+page.svelte',
  'src/routes/+page.svelte', 'src/routes/about/+page.svelte', 'src/routes/services/+page.svelte',
  'src/routes/studios/+page.svelte', 'src/lib/events/ProposeEvent.svelte',
  'src/lib/productions/catalog.ts', 'src/lib/productions/ProductionDetail.svelte'
];
const buildEnv = {
  ...process.env,
  PUBLIC_SUPABASE_URL: 'https://example.test',
  PUBLIC_SUPABASE_ANON_KEY: 'local-operational-test'
};
let preview;
try {
  const sources = join(root, 'src');
  await cp(sources, join(fixture, 'src'), { recursive: true, filter: (path) => relative(sources, path) !== 'staging' });
  for (const file of ['package.json', 'svelte.config.js', 'tsconfig.json', 'vite.config.ts']) {
    await cp(join(root, file), join(fixture, file));
  }
  for (const directory of ['static', 'node_modules']) {
    await symlink(join(root, directory), join(fixture, directory), process.platform === 'win32' ? 'junction' : 'dir');
  }
  for (const file of integration) {
    const source = execFileSync('git', ['show', legacyRevision + ':discografica-romana/' + file], { cwd: root });
    await writeFile(join(fixture, file), source);
  }

  const build = spawn(process.execPath, [vite, 'build'], { cwd: fixture, env: buildEnv, stdio: 'inherit' });
  const [buildCode] = await once(build, 'exit');
  if (buildCode !== 0) throw new Error('Operational test build failed');

  preview = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', '4191', '--strictPort'], {
    cwd: fixture, env: buildEnv, stdio: 'inherit'
  });
  let ready = false;
  for (let attempt = 0; attempt < 30 && preview.exitCode === null; attempt += 1) {
    try {
      const response = await fetch(origin + '/contact', { signal: AbortSignal.timeout(2000) });
      ready = response.ok && (await response.text()).includes('Che cosa vuoi realizzare?');
    } catch { /* Wait for preview to start. */ }
    if (ready) break;
    await delay(500);
  }
  if (!ready) throw new Error('Operational test preview did not start');

  const tests = spawn(process.execPath, ['--test', 'tests/contact.test.mjs'], {
    cwd: root, stdio: 'inherit', env: { ...process.env, CONTACT_TEST_URL: origin }
  });
  const [code] = await once(tests, 'exit');
  process.exitCode = code ?? 1;
} finally {
  if (preview && preview.exitCode === null && preview.signalCode === null) {
    const exited = once(preview, 'exit');
    preview.kill();
    await exited;
  }
  const resolved = await realpath(fixture);
  if (dirname(resolved) !== scratchRoot || !basename(resolved).startsWith('operational-fixture-')) {
    throw new Error('Unexpected operational fixture path');
  }
  await rm(resolved, { recursive: true, force: true });
}
