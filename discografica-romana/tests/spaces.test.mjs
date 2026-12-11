import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = process.env.SPACES_TEST_URL ?? 'http://127.0.0.1:4178';
const screenshotDir = process.env.SPACES_SCREENSHOTS;
const menuLabels = ['La discografica', 'Artisti', 'Residenze', 'Produzioni', 'Spazi', 'Magazine', 'Eventi'];
const video = ['studio-video-grafica-web', 'Studio video, grafica e web', 2];
const technical = ['area-tecnica-multifunzione', 'Area tecnica multifunzione', 3];
const newSpaces = [video, technical];
const homeSpaces = [...newSpaces, ['afg', 'AFG Record Manufacturing']];
const audiovisual = '/services/foto-video-live-session';
const culturalEvents = '/services/eventi-progetti-culturali';
const release = '/services/distribuzione-uscita';
const contextualLinks = [
  ['/', 'Esplora gli spazi', 'muziki-factory'],
  ['/about', 'Conosci gli spazi', 'muziki-factory'],
  ['/services/produzione-musicale', 'Esplora gli studi', 'studi-di-produzione'],
  ['/residencies', 'Scopri gli ambienti', 'ambienti-di-lavoro'],
  ['/services/vinile', 'Conosci AFG', 'afg'],
  ...homeSpaces.map(([id, name]) => ['/', name, id]),
  [audiovisual, video[1], video[0]],
  [audiovisual, technical[1], technical[0]],
  [culturalEvents, technical[1], technical[0]]
];

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.SPACES_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function open(page, path) {
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' })
    ?? await page.reload({ waitUntil: 'networkidle' });
  assert.equal(response.status(), 200, path);
}

async function screenshot(page, name, width) {
  if (!screenshotDir) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(screenshotDir, `${name}-${width}.png`), fullPage: true });
}

for (const width of [1440, 390]) {
  test(`Spazi a ${width} px: navigazione, contenuti condivisi e accessi F08`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await open(page, '/');
      const home = page.getByRole('main').locator('section').filter({
        has: page.getByRole('heading', { name: 'Gli spazi. Le competenze.', exact: true })
      });
      assert.deepEqual(await home.getByRole('heading', { level: 4 }).allTextContents(),
        ['Enisslab', 'Bimbo Records', 'Quiet Chaos', ...homeSpaces.map(([, title]) => title)]);
      const additionalSpaces = home.locator('.dr-grid-three').last();
      assert.deepEqual(await additionalSpaces.locator('.placeholder').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).aspectRatio)), Array(3).fill('16 / 9'));
      assert.equal(await additionalSpaces.evaluate((node) =>
        getComputedStyle(node).gridTemplateColumns.split(' ').length), width === 1440 ? 3 : 1);
      await screenshot(page, 'home', width);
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
        'Muziki Factory', 'Gli studi di produzione', ...newSpaces.map(([, title]) => title), 'AFG', 'Gli ambienti di lavoro',
        'Strumenti e tecnologie', 'Oltre la Factory', 'Lavora con noi', 'Vieni a conoscerci'
      ]);
      assert.deepEqual(await main.locator('.placeholder').evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).aspectRatio)),
      ['21 / 9', ...Array(10).fill('4 / 3'), '16 / 9', ...Array(11).fill('4 / 3')]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.doesNotMatch(await main.innerText(), /laboratorio di falegnameria|lavorazione scenografica/i);
      await screenshot(page, 'spazi', width);
      for (const [id, , photos] of newSpaces) {
        assert.deepEqual(await main.locator('#' + id + ' .placeholder').evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node).aspectRatio)), Array(photos).fill('4 / 3'));
      }
      const videoSection = main.locator('#' + video[0]);
      await videoSection.getByText('Uno spazio dedicato alla produzione audiovisiva, alla comunicazione visiva e alla progettazione digitale, in cui le competenze di Replay Filmmaker e Micol Salomone si incontrano per sviluppare immagini, video, identità visive ed esperienze digitali.', { exact: true }).waitFor();
      assert.deepEqual(await videoSection.getByRole('heading', { level: 3 }).allTextContents(),
        ['Foto e video', 'Grafica e identità visiva', 'Web e digital design']);
      assert.deepEqual(await videoSection.getByRole('listitem').allTextContents().then((items) => items.slice(-13)), [
        'Fotografia e shooting', 'Concept e regia', 'Riprese', 'Montaggio e post-produzione',
        'Visual design', 'Progettazione grafica', 'Identità visiva', 'Comunicazione visiva',
        'UI design', 'UX design', 'Progettazione di siti web', 'Progettazione di interfacce per applicazioni', 'Accessibilità digitale'
      ]);
      assert.deepEqual(await main.locator('#' + technical[0] + ' .dr-bullets').getByRole('listitem').allTextContents(),
        ['Teatro', 'Eventi', 'Performance', 'Shooting fotografici', 'Produzioni video', 'Live session', 'Podcast']);

      const studios = main.locator('#studi-di-produzione');
      const rooms = main.locator('#ambienti-di-lavoro');
      assert.match(await main.locator('#oltre-la-factory').innerText(),
        /Space Cadets · Distribuzione discografica.*distribuzione fisica di musica elettronica indipendente/i);
      assert.deepEqual(await studios.getByRole('heading', { level: 3 }).allTextContents(), ['Bimbo Records', 'Enisslab', 'Quiet Chaos']);
      assert.deepEqual(await rooms.getByRole('heading', { level: 3 }).allTextContents(), ['Studio 1', 'Studio 2', 'Studio 3']);
      for (const [section, destinations] of [
        ['#muziki-factory', ['https://www.muziki.it/']],
        ['#studi-di-produzione', ['/about#cristian-buccioli', '/about#neel', '/about#nicholas-rutigliano',
          '/about#claudio-giordano', '/about#michael-tonanzi', '/services/produzione-musicale']],
        ['#' + video[0], ['/about#jacopo-mancini', '/about#micol-salomone', '/about#nicholas-rutigliano', audiovisual]],
        ['#' + technical[0], [audiovisual, culturalEvents]],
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
        await main.getByRole('link', { name: label, exact: true })
          .and(main.locator(`a[href="/studios#${fragment}"]`)).press('Enter');
        await page.waitForURL(new URL('/studios#' + fragment, base).href);
        await page.waitForFunction((id) => {
          const top = document.getElementById(id)?.getBoundingClientRect().top;
          return top >= document.querySelector('.dr-header').getBoundingClientRect().bottom && top < innerHeight;
        }, fragment);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }

      for (const [path, name, headings] of [
        [audiovisual, 'foto-video-live-session', ['Grafica e identità visiva', 'Web e digital design', 'Replay Filmmaker']],
        [culturalEvents, 'eventi-progetti-culturali', ['Scenografia', 'CTRL+Z']],
        [release, 'distribuzione-uscita', ['Distribuzione fisica', 'Distribuzione digitale', 'MZK Lab', 'Space Cadets']],
        ['/services/vinile', 'vinile', ['Grafica e confezione']],
        ['/services/project-development', 'sviluppo-progetto-musicale', ["Sto preparando un'uscita"]]
      ]) {
        await open(page, path);
        for (const heading of headings) await main.getByRole('heading', { name: heading, exact: true }).waitFor();
        if ([audiovisual, culturalEvents, '/services/project-development'].includes(path)) {
          const contacts = main.getByRole('list', { name: 'Referenti per falegnameria e scenografia' });
          assert.deepEqual(await contacts.getByRole('link').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
            ['/about#cristian-buccioli', '/about#luca-giordano']);
        }
        assert.equal(await main.locator('a[href*="laboratorio-falegnameria-scenografia"]').count(), 0);
        if (path === release) {
          assert.deepEqual(await main.getByRole('list', { name: 'Artisti affiliati a MZK Lab' }).getByRole('link').allTextContents(),
            ['Marco Russo', 'Nùma e i Numeri a Caso', 'Quattordici']);
          assert.match(await main.getByText(/^Distribuzione discografica\. Realtà specializzata/).innerText(),
            /Distribuzione discografica.*distribuzione fisica.*ambient.*techno.*musica sperimentale/);
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        await screenshot(page, name, width);
      }

      await open(page, '/services/produzione-musicale');
      const enisslab = main.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Enisslab', exact: true }) });
      assert.match(await enisslab.innerText(), /Studio indipendente di produzione musicale e post-produzione, mix e mastering/);
      await enisslab.getByText('Fondatore · Enisslab', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

      await open(page, '/services/project-development');
      await main.getByText('Mentorship per piccoli gruppi di 3–4 partecipanti', { exact: true }).waitFor();
      await main.getByRole('link', { name: 'Neel', exact: true }).press('Enter');
      await page.waitForURL(new URL('/artists/neel', base).href);
      await main.getByText('Artista e mastering engineer', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

      for (const [label, purpose] of [['Richiedi uno spazio', 'use'], ['Organizza una visita', 'visit']]) {
        await open(page, '/studios#vieni-a-conoscerci');
        await main.getByRole('link', { name: label, exact: true }).press('Enter');
        await page.waitForURL(new URL('/contact?richiesta=studi&esigenza=' + purpose, base).href);
        if (purpose === 'use') assert.equal(await main.locator('#public-module-studio').isChecked(), true);
        else await main.getByRole('heading', { name: 'Sopralluogo', exact: true }).first().waitFor();
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}
