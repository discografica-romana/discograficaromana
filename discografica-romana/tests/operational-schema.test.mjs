import assert from 'node:assert/strict';
import test from 'node:test';
import { choices, getPath } from './contact-request.mjs';

test('the operational catalog retains all ten briefs and 547 path–field pairs', () => {
  const expected = {
    'progetto-musicale': 27, residenza: 42, produzione: 76, vinile: 62,
    audiovisivo: 80, uscita: 66, evento: 67, studi: 50, collaborazione: 57, orientamento: 20
  };
  const actual = Object.fromEntries(choices.map(({ id }) => {
    const fields = getPath(id).steps.flatMap(({ items }) => items.flatMap((item) => item.fields ?? [item]));
    return [id, new Set(fields.map((field) => field.id)).size];
  }));
  assert.deepEqual(actual, expected);
  assert.equal(Object.values(actual).reduce((total, count) => total + count, 0), 547);
});
