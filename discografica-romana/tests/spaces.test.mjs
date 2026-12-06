import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = process.env.SPACES_TEST_URL ?? 'http://127.0.0.1:4178';
const screenshotDir = process.env.SPACES_SCREENSHOTS;
const menuLabels = ['La discografica', 'Artisti', 'Residenze', 'Produzioni', 'Spazi', 'Magazine', 'Eventi'];
const contextualLinks = [
  ['/', 'Esplora gli spazi', 'muziki-factory'],
  ['/about', 'Conosci gli spazi', 'muziki-factory'],
  ['/services/produzione-musicale', 'Esplora gli studi', 'studi-di-produzione'],
  ['/residencies', 'Scopri gli ambienti', 'ambienti-di-lavoro'],
  ['/services/vinile', 'Conosci AFG', 'afg']
];

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.SPACES_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' })
    ?? await page.reload({ waitUntil: 'networkidle' });
  assert.equal(response.status(), 200, path);
}

for (const width of [1440, 390]) {
  test(`Spazi a ${width} px: navigazione, contenuti condivisi e accessi F08`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await open(page, '/');
      const menu = page.getByRole('navigation', { name: 'Navigazione principale' });
      if (width === 390) await page.getByRole('button', { name: 'Menu' }).press('Enter');
      await menu.waitFor();
      assert.deepEqual(await menu.getByRole('link').allTextContents(), [...menuLabels, 'Contatti']);
      const menuLink = menu.getByRole('link', { name: 'Spazi', exact: true });
      await menuLink.focus();
      assert.equal(await menuLink.evaluate((link) => link.matches(':focus-visible')), true);
      await page.keyboard.press('Enter');
      await page.waitForURL(new URL('/studios', base).href);
      const main = page.getByRole('main');
      await main.getByRole('heading', { name: 'Spazi', exact: true, level: 1 }).waitFor();
      assert.equal(await page.title(), 'Spazi · Discografica Romana');
      assert.equal(await page.locator('#site-menu [aria-current="page"]').textContent(), 'Spazi');
      if (width === 390) assert.equal(await menu.isVisible(), false);
      assert.deepEqual(await page.getByRole('navigation', { name: 'Navigazione nel footer' }).getByRole('link').allTextContents(), menuLabels);
      assert.deepEqual(await main.getByRole('heading', { level: 2 }).allTextContents(), [
        'Muziki Factory', 'Gli studi di produzione', 'AFG', 'Gli ambienti di lavoro',
        'Strumenti e tecnologie', 'Oltre la Factory', 'Lavora con noi', 'Vieni a conoscerci'
      ]);
      assert.deepEqual(await main.locator('.placeholder').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).aspectRatio)),
      ['21 / 9', ...Array(5).fill('4 / 3'), '16 / 9', ...Array(9).fill('4 / 3')]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (screenshotDir) {
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(screenshotDir, `spazi-${width}.png`), fullPage: true });
      }

      const studios = main.locator('#studi-di-produzione');
      const rooms = main.locator('#ambienti-di-lavoro');
      assert.deepEqual(await studios.getByRole('heading', { level: 3 }).allTextContents(), ['Bimbo Records', 'Enisslab', 'Quiet Chaos']);
      assert.deepEqual(await rooms.getByRole('heading', { level: 3 }).allTextContents(), ['Studio 1', 'Studio 2', 'Studio 3']);
      for (const [section, destinations] of [
        ['#muziki-factory', ['https://www.muziki.it/']],
        ['#studi-di-produzione', ['/about#cristian-buccioli', '/about#neel', '/about#nicholas-rutigliano',
          '/about#claudio-giordano', '/about#michael-tonanzi', '/services/produzione-musicale']],
        ['#afg', ['/about#andrea-ferrari', '/services/vinile', 'https://afgmediacompany.com/it/']],
        ['#ambienti-di-lavoro', ['/residencies']],
        ['#oltre-la-factory', ['/about#rete']],
        ['#lavora-con-noi', ['/services/produzione-musicale', '/residencies', '/services/vinile']]
      ]) {
        assert.deepEqual(await main.locator(section).getByRole('link').evaluateAll((links) =>
          links.map((link) => link.getAttribute('href'))), destinations);
      }

      for (const [source, label, fragment] of contextualLinks) {
        await open(page, source);
        await main.getByRole('link', { name: label, exact: true }).press('Enter');
        await page.waitForURL(new URL('/studios#' + fragment, base).href);
        await page.waitForFunction((id) => {
          const top = document.getElementById(id)?.getBoundingClientRect().top;
          return top >= document.querySelector('.dr-header').getBoundingClientRect().bottom && top < innerHeight;
        }, fragment);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }

      for (const [label, purpose] of [['Richiedi uno spazio', 'use'], ['Organizza una visita', 'visit']]) {
        await open(page, '/studios#vieni-a-conoscerci');
        await main.getByRole('link', { name: label, exact: true }).press('Enter');
        await page.waitForURL(new URL('/contact?richiesta=studi&esigenza=' + purpose, base).href);
        const selected = main.locator('input[name="contact-field-studio-purpose"]:checked');
        assert.equal(await selected.inputValue(), purpose);
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}
