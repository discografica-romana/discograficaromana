import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { eventStatus, formatEventTime, groupEvents } from '../src/lib/events/schedule.ts';

const base = process.env.EVENTS_TEST_URL ?? 'http://127.0.0.1:8787';
const recent = '/events/punto-critico-quattordici-castelletto-art-fest';
const older = '/events/ctrl-z-tempo-sotterraneo-ritmo-umano';
const arrakis = '/events/arrakis';
const discografica = '/events/discografica-romana';
const reference = Date.parse('2026-12-07T12:00:00+01:00');

test('Ordine, pubblicazione e filtri multipli con una data di riferimento controllata', () => {
  const entry = (slug, day, networks = ['ctrl-z'], editorialStatus = 'published') =>
    ({ slug, date: day ? { day } : undefined, networks, editorialStatus });
  const shared = entry('shared', '2026-12-08', ['ctrl-z', 'afg']);
  const sources = [
    entry('later', '2026-12-19'),
    entry('old', '2025-11-14'),
    entry('invalid', '2027-02-29'),
    entry('recent', '2026-11-08'),
    entry('draft', '2026-12-09', ['ctrl-z'], 'draft'),
    entry('undated'),
    shared
  ];
  assert.deepEqual(groupEvents(sources, reference).upcoming.map(({ slug }) => slug), ['shared', 'later']);
  assert.deepEqual(groupEvents(sources, reference).archive.map(({ slug }) => slug), ['recent', 'old']);
  assert.deepEqual(groupEvents(sources, reference, 'afg').upcoming, [shared]);
  assert.equal(groupEvents(sources, reference, 'ctrl-z').upcoming.filter(({ slug }) => slug === 'shared').length, 1);
  assert.deepEqual(groupEvents(sources, reference, 'enisslab'), { upcoming: [], archive: [] });
});

test('Il calendario romano gestisce mezzanotte, ora legale e orario a cavallo di due giorni', () => {
  const dayOnly = { day: '2026-06-02' };
  assert.equal(eventStatus(dayOnly, Date.parse('2026-06-01T21:59:59Z')), 'upcoming');
  assert.equal(eventStatus(dayOnly, Date.parse('2026-06-01T22:00:00Z')), 'today');
  assert.equal(eventStatus(dayOnly, Date.parse('2026-06-02T22:00:00Z')), 'archive');
  const late = { day: '2025-11-14', start: '2025-11-14T21:30:00+01:00', end: '2025-11-15T02:30:00+01:00' };
  assert.equal(eventStatus(late, Date.parse('2025-11-14T20:29:59Z')), 'upcoming');
  assert.equal(eventStatus(late, Date.parse('2025-11-15T01:29:59Z')), 'ongoing');
  assert.equal(eventStatus(late, Date.parse('2025-11-15T01:30:00Z')), 'archive');
  assert.equal(formatEventTime(late.end), '02:30');
});

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.EVENTS_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

const hrefs = (links) => links.evaluateAll((elements) => elements.map((element) => element.getAttribute('href')));
const assertFocus = async (target) => {
  assert.equal(await target.evaluate((node) => node === document.activeElement
    && node.matches(':focus-visible') && getComputedStyle(node).outlineStyle !== 'none'), true);
};

for (const width of [1440, 390]) {
  test(`Indice e dettagli Eventi a ${width} px`, async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId: 'America/Los_Angeles' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      const main = page.getByRole('main');
      const noOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.equal((await page.goto(new URL('/events', base).href)).status(), 200);
      await main.getByText('Non ci sono nuove date pubblicate.').waitFor();
      const cards = main.getByRole('article');
      const filters = main.getByRole('group', { name: 'Realtà coinvolte' });
      const all = filters.getByRole('button', { name: 'Tutti', exact: true });
      await filters.locator('button:enabled').first().waitFor();
      assert.deepEqual(await filters.getByRole('button').allTextContents(), ['Tutti', 'Discografica Romana', 'AFG', 'Enisslab', 'CTRL-Z']);
      assert.deepEqual(await hrefs(cards.getByRole('link')), [recent, arrakis, older, discografica]);
      assert.deepEqual(await cards.locator('time').allTextContents(), ['8 novembre 2026', '18 ottobre 2026', '14 novembre 2025', '7 giugno 2025']);
      const cardTitle = await cards.first().getByRole('heading').boundingBox();
      const cardCover = await cards.first().locator('.event-cover').boundingBox();
      if (width === 390) assert.ok(cardTitle.y + cardTitle.height < cardCover.y);
      else assert.ok(cardCover.x + cardCover.width < cardTitle.x);
      await noOverflow();
      for (const name of ['Discografica Romana', 'AFG', 'Enisslab']) {
        const filter = filters.getByRole('button', { name, exact: true });
        await filter.press('Space');
        await assertFocus(filter);
        assert.equal(await filter.getAttribute('aria-pressed'), 'true');
        assert.deepEqual(await hrefs(cards.getByRole('link')), {
          'Discografica Romana': [discografica], AFG: [arrakis, discografica], Enisslab: [arrakis]
        }[name]);
      }
      await page.keyboard.press('Tab');
      const ctrlZ = filters.getByRole('button', { name: 'CTRL-Z' });
      await assertFocus(ctrlZ);
      await ctrlZ.press('Enter');
      assert.deepEqual(await hrefs(cards.getByRole('link')), [recent, older]);
      await all.press('Enter');
      await assertFocus(all);

      for (const [path, title, sourceLabel, source, times, credit] of [
        [recent, 'Punto Critico — Quattordici al Castelletto Art Fest', 'Programma ufficiale',
          'https://culture.roma.it/appuntamento/appuntamenti-del-8-novembre/', ['8 novembre 2026', '21:00'], 'PROTEO ETS'],
        [older, 'Ctrl+Z — Tempo sotterraneo, Ritmo Umano', 'Scheda originale',
          'https://ra.co/events/2301863', ['14 novembre 2025', '21:30', '02:30'], 'Scomodo']
      ]) {
        assert.equal((await page.goto(new URL(path, base).href)).status(), 200);
        assert.equal((await page.reload()).status(), 200);
        const heading = main.getByRole('heading', { name: title, exact: true });
        await heading.waitFor();
        await main.getByText('In archivio', { exact: false }).waitFor();
        assert.deepEqual(await main.locator('time').allTextContents(), times);
        assert.equal(await main.getByRole('link', { name: sourceLabel }).getAttribute('href'), source);
        await main.getByText(credit, { exact: true }).waitFor();
        assert.equal(await main.getByRole('link', { name: /Biglietti|Prenota/ }).count(), 0);
        const artist = main.locator('a[href="/artists/quattordici"]');
        assert.equal((await page.request.get(new URL(await artist.getAttribute('href'), base).href)).status(), 200);
        const cover = main.locator('.opening-cover .placeholder');
        assert.equal(await cover.evaluate((element) => getComputedStyle(element).aspectRatio), '4 / 5');
        const coverBox = await cover.boundingBox();
        const headingBox = await heading.boundingBox();
        assert.ok(Math.abs(coverBox.width / coverBox.height - 0.8) < 0.01);
        if (width === 390) assert.ok(headingBox.y + headingBox.height < coverBox.y);
        else assert.ok(headingBox.x + headingBox.width < coverBox.x);
        await noOverflow();
        const back = main.getByRole('link', { name: 'Torna agli eventi' });
        await back.focus();
        await page.keyboard.press('Tab');
        await assertFocus(main.getByRole('link', { name: sourceLabel }));
        await page.keyboard.press('Tab');
        await assertFocus(artist);
        assert.equal(await main.getByRole('link', { name: 'Parliamone' }).getAttribute('href'), '/contact?richiesta=evento');
      }

      for (const [path, title, dates, ratios, relatedLinks] of [
        [arrakis, 'Arrakis', ['18 ottobre 2026', '18:00', '22:00'], ['4 / 5', '16 / 9', '4 / 3', '4 / 3'],
          ['/studios#afg', '/studios#studi-di-produzione', '/artists/neel', '/about#andrea-ferrari', '/services/vinile']],
        [discografica, 'Discografica Romana', ['7 giugno 2025', '15:00', '24:00'], ['4 / 5', '4 / 3', '4 / 3'],
          ['/about', '/studios', '/services/produzione-musicale', '/services/vinile']]
      ]) {
        assert.equal((await page.goto(new URL(path, base).href)).status(), 200);
        assert.equal((await page.reload()).status(), 200);
        await main.getByRole('heading', { name: title, exact: true }).waitFor();
        assert.deepEqual(await main.locator('time').allTextContents(), dates);
        assert.deepEqual(await main.locator('.placeholder').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).aspectRatio)), ratios);
        const links = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Nel sito', exact: true }) });
        assert.deepEqual(await hrefs(links.getByRole('link')), relatedLinks);
        assert.equal(await main.getByRole('link', { name: /Biglietti|Prenota/ }).count(), 0);
        await noOverflow();
      }

      await main.getByRole('link', { name: 'Parliamone' }).press('Enter');
      await page.waitForURL(new URL('/contact?richiesta=evento', base).href);
      await main.getByRole('heading', { name: 'Eventi e progetti culturali', exact: true }).waitFor();
      assert.equal((await page.goto(base)).status(), 200);
      assert.deepEqual(await hrefs(main.locator('a[href^="/events/"]')), [recent, arrakis]);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
}
