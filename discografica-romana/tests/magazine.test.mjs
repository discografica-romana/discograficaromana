import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const base = process.env.MAGAZINE_TEST_URL ?? 'http://127.0.0.1:8787';
const memoriterSummary = 'Un viaggio musicale personale attraverso dieci tracce, alla scoperta dei ricordi, delle emozioni e delle esperienze che abitano la nostra memoria.';
const editorial = await readFile(new URL('../../docs/EDITORIAL.md', import.meta.url), 'utf8');
const memoriterDescription = editorial.split('### Descrizione ufficiale')[1].split('### Crediti del progetto')[0]
  .trim().split(/\r?\n\r?\n/);
const platforms = [
  'https://www.youtube.com/@Memoriter_13/videos',
  'https://soundcloud.com/memoriter-13',
  'https://www.instagram.com/memoriter_13/'
];
const entries = [
  ['memoriter', 'Dentro DR · Podcast', ['1 / 1', '16 / 9'], [...platforms, '/about']],
  ['artisti-resident', 'Artisti · Articolo', ['3 / 4', '3 / 4'], ['/artists', '/about']],
  ['residenze', 'Residenze · Articolo', ['4 / 3', '16 / 9'], ['/residencies', '/studios']],
  ['dentro-gli-spazi', 'Dentro DR · Articolo', ['16 / 9', '4 / 3', '4 / 3'], ['/studios', '/services/produzione-musicale', '/services/vinile']]
];
const paths = entries.map(([slug]) => '/magazine/' + slug);
const retired = [
  'diario-di-una-sessione', 'una-catena-per-la-voce', 'mappe-di-ascolto', 'tre-giorni-in-studio',
  'arrangiare-per-sottrazione', 'ascoltare-insieme'
];

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.MAGAZINE_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function open(page, path) {
  assert.equal((await page.goto(new URL(path, base).href)).status(), 200, path);
}

async function assertFocus(locator) {
  assert.equal(await locator.evaluate((node) => node === document.activeElement
    && node.matches(':focus-visible') && getComputedStyle(node).outlineStyle !== 'none'), true);
}

function ratios(main) {
  return main.locator('.placeholder').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).aspectRatio));
}

function hrefs(links) {
  return links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
}

for (const width of [1440, 390]) {
  test(`Indice e dettagli Magazine a ${width} px`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await open(page, '/');
      await page.getByText(memoriterSummary, { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await open(page, '/magazine');
      const main = page.getByRole('main');
      const filters = main.getByRole('group', { name: 'Categorie del Magazine' });
      const cards = main.getByRole('article');
      const all = filters.getByRole('button', { name: 'Tutti', exact: true });
      const gear = filters.getByRole('button', { name: 'Gear', exact: true });
      const cardLinks = cards.getByRole('link');
      assert.deepEqual(await filters.getByRole('button').allTextContents(), [
        'Tutti', 'Dentro DR', 'Residenze', 'Artisti', 'Gear', 'Uscite', 'Scena ed eventi'
      ]);
      assert.deepEqual(await hrefs(cardLinks), paths);
      await cards.first().getByText(memoriterSummary, { exact: true }).waitFor();
      assert.deepEqual(await ratios(main), entries.map((entry) => entry[2][0]));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const positions = await Promise.all((await cards.all()).map((card) => card.boundingBox()));
      assert.ok(positions[0].y < positions[1].y && positions[3].y > positions[2].y);
      assert.equal(positions[2].x > positions[1].x, width === 1440);
      assert.equal(positions[2].y === positions[1].y, width === 1440);

      await filters.getByRole('button', { name: 'Dentro DR' }).click();
      assert.deepEqual(await hrefs(cardLinks), [paths[0], paths[3]]);
      await filters.getByRole('button', { name: 'Residenze' }).click();
      assert.deepEqual(await hrefs(cardLinks), [paths[2]]);
      await filters.getByRole('button', { name: 'Artisti' }).click();
      assert.deepEqual(await hrefs(cardLinks), [paths[1]]);
      for (const name of ['Gear', 'Uscite', 'Scena ed eventi']) {
        await filters.getByRole('button', { name, exact: true }).click();
        await main.getByRole('status').getByText('Non ci sono ancora contenuti in questa categoria.').waitFor();
        assert.equal(await cards.count(), 0);
      }
      await gear.focus();
      await page.keyboard.press('Space');
      for (let index = 0; index < 3; index++) await page.keyboard.press('Tab');
      const reset = main.getByRole('button', { name: 'Mostra tutti' });
      await assertFocus(reset);
      await page.keyboard.press('Enter');
      await assertFocus(all);
      assert.equal(await all.getAttribute('aria-pressed'), 'true');
      for (let index = 0; index < 6; index++) await page.keyboard.press('Tab');
      for (const link of await cardLinks.all()) {
        await page.keyboard.press('Tab');
        await assertFocus(link);
      }
      await page.keyboard.press('Enter');
      await page.waitForURL(new URL(paths[3], base).href);
      const back = main.getByRole('link', { name: 'Torna al Magazine' });
      await back.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(new URL('/magazine', base).href);

      for (const [index, [, metadata, media, links]] of entries.entries()) {
        await open(page, paths[index]);
        assert.equal(await main.getByRole('heading', { level: 1 }).count(), 1);
        await main.getByText(metadata, { exact: true }).waitFor();
        assert.deepEqual(await ratios(main), media);
        assert.equal(await main.locator('time, .dr-byline, iframe, img').count(), 0);
        if (index === 0) {
          const description = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Il progetto', exact: true }) });
          assert.deepEqual(await description.locator('p').allTextContents(), memoriterDescription);
          const credits = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Crediti', exact: true }) });
          assert.deepEqual(await credits.locator('dt, dd').allTextContents(), [
            'Creato e condotto da', 'Barbara Cavalier', 'Nato al', 'Fanfulla',
            'Prodotto da', 'Enisslab e Muziki Factory', 'Registrato presso', 'Muziki Factory',
            'Logo e grafiche', 'Olivia Spadolini'
          ]);
        }
        const detailLinks = main.getByRole('link');
        assert.deepEqual(await hrefs(detailLinks), ['/magazine', ...links]);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        assert.ok((await main.locator('.cover').boundingBox()).height <= (index === 1 ? 500 : 705));
        if (index === 3) {
          const [first, second] = await Promise.all((await main.locator('.image-pair .placeholder').all())
            .map((image) => image.boundingBox()));
          assert.equal(second.x > first.x, width === 1440);
          assert.equal(second.y > first.y, width === 390);
        }
        await back.focus();
        for (const link of (await detailLinks.all()).slice(1)) {
          await page.keyboard.press('Tab');
          await assertFocus(link);
        }
        for (const href of links.filter((link) => link.startsWith('/'))) {
          const response = await page.request.get(new URL(href, base).href, { timeout: 60_000 });
          assert.equal(response.status(), 200, href);
        }
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}

test('I sei URL ritirati reindirizzano e i rimandi pubblici restano validi', async () => {
  const page = await browser.newPage();
  try {
    for (const slug of retired) {
      const response = await page.request.get(new URL('/magazine/' + slug, base).href, { maxRedirects: 0 });
      assert.equal(response.status(), 301, slug);
      assert.equal(response.headers().location, '/magazine', slug);
    }
    assert.equal((await page.request.get(new URL('/magazine/contenuto-inesistente', base).href)).status(), 404);
    await open(page, '/magazine');
    await page.getByRole('button', { name: 'Scena ed eventi' }).click();
    await page.getByRole('main').getByRole('link', { name: 'Tutti gli eventi' }).click();
    await page.waitForURL(new URL('/events', base).href);
    await open(page, '/');
    const editorial = page.getByRole('main').locator('section').filter({
      has: page.getByRole('heading', { name: 'Dal Magazine', exact: true })
    });
    assert.deepEqual(await hrefs(editorial.locator('a[href^="https://"]')), [platforms[2], platforms[0], platforms[1]]);
  } finally {
    await page.close();
  }
});
