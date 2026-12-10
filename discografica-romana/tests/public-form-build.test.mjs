import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import test from 'node:test';

const excluded = /\/contact\/(?:choices|paths|operational-entry|ContactExperience|Wizard|vinyl|VinylDisc|VinylSummary|residency|music-production|audiovisual-production|release|events|studios|collaboration)\.(?:ts|svelte)(?:$|\?)/;
const operationalConfirmation = /Richiesta inviata\.|Grazie per averci contattato\.|Il nostro team valuter|Invia un\\?'altra richiesta/;
for (const [name, output] of [
  ['standard', new URL('../.svelte-kit/output/', import.meta.url)],
  ['staging', new URL('../src/staging/.svelte-kit/output/', import.meta.url)]
]) {
  test(name + ' build excludes operational modules from all static and dynamic chunks', async () => {
    for (const kind of ['client', 'server']) {
      const root = new URL(kind + '/', output);
      const manifest = JSON.parse(await readFile(new URL('.vite/manifest.json', root), 'utf8'));
      for (const item of Object.values(manifest)) {
        for (const link of [...(item.imports ?? []), ...(item.dynamicImports ?? [])]) assert.ok(manifest[link], link);
        assert.ok((await stat(new URL(item.file, root))).isFile(), item.file);
      }
      const files = await readdir(root, { recursive: true });
      for (const file of files.filter((file) => file.endsWith('.js'))) {
        const code = await readFile(new URL(file.replaceAll('\\', '/'), root), 'utf8');
        assert.equal(operationalConfirmation.test(code), false, `Operational confirmation in ${kind}/${file}`);
      }
      const chunks = files.filter((file) => file.endsWith('.js') && files.includes(file + '.map'));
      assert.ok(chunks.length > 10, 'Build with --sourcemap before running this check');
      const sources = new Set();
      for (const chunk of chunks) {
        const map = JSON.parse(await readFile(new URL((chunk + '.map').replaceAll('\\', '/'), root), 'utf8'));
        for (const source of map.sources) sources.add(source.replaceAll('\\', '/'));
      }
      assert.ok([...sources].some((source) => source.includes('/contact/public/PublicContact.svelte')), kind);
      assert.deepEqual([...sources].filter((source) => excluded.test(source)), [], kind);
      assert.deepEqual(Object.keys(manifest).filter((source) => excluded.test(source)), [], kind);
    }
  });
}
