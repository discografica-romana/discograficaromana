import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = process.env.ABOUT_TEST_URL ?? 'http://127.0.0.1:4178';
const screenshotDir = process.env.ABOUT_SCREENSHOTS;
const residents = {
  'quattordici': 'MZK',
  'yuman': 'Leave Music',
  'numa-e-i-numeri-a-caso': 'MZK',
  'marco-russo': 'MZK'
};
const neel = 'Neel — Giuseppe Tillieci';
const entrances = [
  ['/contact?richiesta=progetto-musicale', 'Sviluppa il tuo progetto musicale.'],
  ['/contact?richiesta=collaborazione', 'Le idee crescono quando si incontrano.']
];

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.ABOUT_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href) ?? await page.reload();
  assert.equal(response.status(), 200, path);
}

for (const width of [1440, 390]) {
  test(`About a ${width} px: sezioni, ancora e percorsi da tastiera`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await open(page, '/about');
      const main = page.getByRole('main');
      assert.deepEqual(await main.getByRole('heading', { level: 2 }).allTextContents(), [
        'Prima il collettivo, poi il nome.', 'Perché esistiamo', 'Indipendenti, insieme',
        'Come lavoriamo', 'Chi fa parte di DR', 'Il luogo e la rete', 'Oltre la produzione',
        'Costruiamo qualcosa insieme'
      ]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.deepEqual(await main.locator('.placeholder').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).aspectRatio)), [
        '21 / 9', '16 / 9', ...Array(5).fill('3 / 4'), '21 / 9', '4 / 3', '4 / 3'
      ]);
      if (screenshotDir) {
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(screenshotDir, `about-${width}.png`), fullPage: true });
      }

      const links = await main.getByRole('link').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href')).filter((href) => href.startsWith('/')));
      const expected = [
        '/services', ...Object.keys(residents).map((slug) => '/artists/' + slug),
        '/artists/neel', '/studios', '/artists', '/magazine', '/events', ...entrances.map(([href]) => href)
      ];
      assert.deepEqual(links, expected);
      for (const href of links.filter((value) => !value.startsWith('/contact'))) {
        assert.equal((await page.request.get(new URL(href, base).href)).status(), 200, href);
      }

      await open(page, '/about#rete');
      const network = page.locator('#rete');
      assert.equal(await network.getByRole('listitem').count(), 11);
      await network.getByRole('heading', { name: 'MZK', exact: true }).waitFor();
      assert.doesNotMatch(await network.innerText(), /Leave Music|Spazio Disponibile/);
      const anchorTop = (await network.boundingBox()).y;
      const header = await page.locator('.dr-header').boundingBox();
      assert.ok(anchorTop >= header.y + header.height && anchorTop < 900);

      for (const [href, title] of entrances) {
        await open(page, '/about');
        const target = main.locator(`a[href="${href}"]`);
        const totalLinks = await page.getByRole('link').count();
        for (let tab = 0; tab < totalLinks + 5; tab++) {
          await page.keyboard.press('Tab');
          if (await target.evaluate((node) => node === document.activeElement)) break;
        }
        assert.equal(await target.evaluate((node) => node.matches(':focus-visible') && getComputedStyle(node).outlineStyle !== 'none'), true);
        assert.equal(await target.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          return bounds.top >= document.querySelector('.dr-header').getBoundingClientRect().bottom
            && bounds.bottom <= innerHeight;
        }), true);
        await page.keyboard.press('Enter');
        await page.waitForURL(new URL(href, base).href);
        await page.getByRole('heading', { name: title, exact: true }).waitFor();
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}

test('Profili e affiliazioni coerenti fra About, Artisti e Home', async () => {
  const page = await browser.newPage();
  try {
    await open(page, '/about');
    for (const [slug, label] of Object.entries(residents)) {
      const card = page.getByRole('article').filter({ has: page.locator(`a[href="/artists/${slug}"]`) });
      assert.deepEqual(await card.locator('dd').allTextContents(), ['Resident', label]);
    }
    const neelCard = page.getByRole('article').filter({ has: page.getByRole('heading', { name: neel }) });
    assert.doesNotMatch(await neelCard.locator('dl').innerText(), /Resident|esclusiv/i);
    assert.match(await neelCard.innerText(), /Cofondatore · Spazio Disponibile/);

    await open(page, '/artists');
    await page.getByRole('link', { name: neel, exact: true }).click();
    await page.getByRole('heading', { level: 1, name: neel }).waitFor();
    assert.match(await page.getByRole('main').locator('dl').innerText(), /Cofondatore · Spazio Disponibile/);
    assert.doesNotMatch(await page.getByRole('main').locator('dl').innerText(), /Resident/);
    for (const [slug, label] of Object.entries(residents)) {
      await open(page, '/artists/' + slug);
      assert.equal(await page.getByRole('main').locator('dd').innerText(), label);
    }

    await open(page, '/');
    const homeResidents = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Artisti resident', exact: true }) });
    assert.deepEqual(await homeResidents.locator('a[href^="/artists/"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href'))), Object.keys(residents).map((slug) => '/artists/' + slug));
    await page.getByRole('heading', { name: 'MZK', exact: true }).waitFor();
  } finally {
    await page.close();
  }
});
