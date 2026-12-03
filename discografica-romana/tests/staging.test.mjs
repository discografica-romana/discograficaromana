import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';

const base = new URL(process.env.STAGING_TEST_URL ?? 'http://127.0.0.1:8787');
const ask = '/contact?richiesta=orientamento';

test('Worker serves only Contatti and its assets with noindex', async () => {
  const request = (path, options) => fetch(new URL(path, base), { redirect: 'manual', ...options });
  const root = await request('/');
  assert.equal(root.status, 307);
  assert.equal(root.headers.get('location'), '/contact');
  assert.match(root.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);

  const contact = await request(ask);
  assert.equal(contact.status, 200);
  assert.match(contact.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);
  assert.equal(contact.headers.get('cache-control'), 'no-store');
  assert.match(await contact.text(), /Raccontaci/);

  const robots = await request('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);
  assert.match(await robots.text(), /^User-agent: \*\r?\nDisallow: \//);

  for (const path of [
    '/login', '/login/__data.json', '/register', '/signup', '/admin',
    '/admin/__data.json', '/admin/artists', '/auth/callback', '/auth/v1/token',
    '/api', '/api/contact', '/api/auth', '/rest/v1/artists', '/studios',
    '/residencies', '/services', '/artists', '/about', '/magazine', '/events',
    '/sitemap.xml', '/.env', '/.dev.vars', '/images/hero-poster.jpg'
  ]) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
    assert.match(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/, path);
  }

  for (const path of ['/contact', '/login', '/register', '/admin', '/api/contact', '/auth/callback']) {
    const response = await request(path, { method: 'POST' });
    assert.equal(response.status, 405, path);
    assert.equal(response.headers.get('allow'), 'GET, HEAD', path);
  }
});

test('Contatti works by keyboard at 1440 and 390 px without sending or storing answers', async () => {
  const browser = await chromium.launch({ channel: process.env.CONTACT_TEST_CHANNEL });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.setDefaultTimeout(5000);
      const requests = [];
      const errors = [];
      page.on('request', (request) => requests.push(request));
      page.on('pageerror', (error) => errors.push(error.message));
      const button = (name) => page.getByRole('button', { name, exact: true });
      const field = (name) => page.locator('#contact-field-' + name);
      const selector = page.getByRole('navigation', { name: 'Che cosa vuoi realizzare?' });
      const completion = page.getByRole('heading', { name: 'Richiesta inviata.', exact: true });
      const choices = [
        'progetto-musicale', 'residenza', 'produzione', 'vinile', 'audiovisivo',
        'uscita', 'evento', 'studi', 'collaborazione', 'orientamento'
      ];
      const marker = 'StagingTestMarker';
      try {
        await page.goto(base.href, { waitUntil: 'networkidle' });
        assert.equal(new URL(page.url()).pathname, '/contact');
        const links = selector.getByRole('link');
        assert.deepEqual(await links.evaluateAll((items) => items.map((item) =>
          new URL(item.href).searchParams.get('richiesta')
        )), choices);
        assert.equal(await page.locator('header a[href]').count(), 2);
        assert.equal(await page.locator('.dr-logo img').evaluate((img) => img.complete && img.naturalWidth > 0), true);
        const logoUrl = await page.locator('.dr-logo img').evaluate((img) => img.src);
        const logo = await page.request.head(logoUrl);
        assert.equal(logo.status(), 200);
        assert.match(logo.headers()['x-robots-tag'] ?? '', /\bnoindex\b/);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

        await page.keyboard.press('Tab');
        await page.getByRole('link', { name: 'Vai al contenuto' }).and(page.locator(':focus')).waitFor();
        await page.keyboard.press('Enter');
        await page.locator('#main-content:focus').waitFor();
        for (const id of choices) {
          const choice = page.locator('#contact-choice-' + id);
          await choice.focus();
          await page.keyboard.press('Enter');
          await page.locator('#contact-path-title:focus').waitFor();
          assert.equal(await selector.count(), 0, id);
          assert.equal(new URL(page.url()).searchParams.get('richiesta'), id);
          assert.equal(await page.evaluate(() => {
            const title = document.querySelector('#contact-path-title').getBoundingClientRect();
            const header = document.querySelector('.dr-header').getBoundingClientRect();
            return title.top >= header.bottom && document.documentElement.scrollWidth <= innerWidth;
          }), true, id);
          await button('Torna alle esigenze').click();
          await choice.and(page.locator(':focus')).waitFor();
        }

        await page.goto(new URL(ask, base).href);
        await page.locator('#contact-path-title:focus').waitFor();
        await page.getByRole('radio', { name: "Ho un'altra richiesta", exact: true }).check();
        await field('idea').fill(marker);
        await button('Torna alle esigenze').click();
        await button('Continua la compilazione').click();
        assert.equal(await field('idea').inputValue(), marker);
        await button('Continua').click();
        await field('name').fill(marker);
        await field('email').fill('staging-marker@example.test');
        await button('Rivedi il messaggio').click();
        await page.locator('.contact-summary').getByText(marker, { exact: true }).first().waitFor();
        await button('Invia il tuo messaggio').click();
        await completion.and(page.locator(':focus')).waitFor();
        await page.waitForURL(new URL('/contact', base).href);
        await page.getByRole('link', { name: 'Torna alla home', exact: true }).click();
        await selector.waitFor();

        assert.equal(await completion.count(), 0);
        await page.goto(new URL(ask, base).href, { waitUntil: 'networkidle' });
        assert.equal(await field('idea').inputValue(), '');
        for (const request of requests) {
          assert.equal(new URL(request.url()).origin, base.origin);
          assert.equal(request.method(), 'GET');
          assert.equal(request.postData(), null);
          assert.doesNotMatch(decodeURIComponent(request.url()), /StagingTestMarker|staging-marker@example\.test/);
        }
        assert.deepEqual(await page.context().cookies(), []);
        const storage = await page.evaluate(() => ({
          local: Object.entries(localStorage),
          session: Object.entries(sessionStorage)
        }));
        assert.deepEqual(storage.local, []);
        for (const [key, value] of storage.session) {
          assert.ok(['sveltekit:scroll', 'sveltekit:snapshot'].includes(key), key);
          assert.doesNotMatch(value, /StagingTestMarker|staging-marker@example\.test/);
        }
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});
