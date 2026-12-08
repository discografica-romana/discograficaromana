import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const { outputFiles } = await build({
  stdin: {
    contents: `
      export { choices } from './src/lib/contact/choices';
      export { getPath } from './src/lib/contact/paths';
      export { prepareRequest } from './src/lib/contact/form';
    `,
    resolveDir: root
  },
  bundle: true,
  alias: { $lib: fileURLToPath(new URL('../src/lib/', import.meta.url)) },
  format: 'esm',
  platform: 'node',
  write: false
});
export const { choices, getPath, prepareRequest } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
);

export async function collectRequest(page) {
  const { title, answers } = await page.locator('.contact-panel').evaluate((panel) => {
    const answers = {};
    for (const field of panel.querySelectorAll('.contact-section-form .contact-field')) {
      const control = field.querySelector('input[id], textarea[id], select[id], summary[id]');
      if (!control?.id.startsWith('contact-field-')) continue;
      const id = control.id.slice('contact-field-'.length);
      if (field.matches('fieldset')) {
        const radio = field.querySelector('input[type="radio"]:checked');
        answers[id] = radio?.value ?? Array.from(field.querySelectorAll('input[type="checkbox"]:checked'), (option) => option.value);
        continue;
      }
      const repeated = control.type === 'url' && /-\d+$/.test(id) && field.querySelector('button[aria-label^="Rimuovi riferimento"]');
      if (repeated) {
        const group = id.replace(/-\d+$/, '');
        (answers[group] ??= []).push(control.value);
      } else {
        answers[id] = field.querySelector('input[type="checkbox"]:checked')?.value ?? control.value;
      }
    }
    return { title: panel.querySelector('#contact-path-title').textContent, answers };
  });
  const path = choices.map(({ id }) => getPath(id)).find((candidate) => candidate.title === title);
  return prepareRequest(path, answers);
}
