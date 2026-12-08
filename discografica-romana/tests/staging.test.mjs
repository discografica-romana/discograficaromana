import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright';

const base = new URL(process.env.STAGING_TEST_URL ?? 'http://127.0.0.1:8787');
const ask = '/contact?richiesta=orientamento';
const navigation = ['/about', '/artists', '/residencies', '/services', '/studios', '/magazine', '/events'];
const choices = [
  'progetto-musicale', 'residenza', 'produzione', 'vinile', 'audiovisivo',
  'uscita', 'evento', 'studi', 'collaborazione', 'orientamento'
];
const productionRoutes = [
  '/services/project-development', '/services/produzione-musicale', '/residencies',
  '/services/vinile', '/services/foto-video-live-session', '/services/distribuzione-uscita',
  '/services/eventi-progetti-culturali'
];
const magazineDetails = ['memoriter', 'artisti-resident', 'residenze', 'dentro-gli-spazi'];
const eventDetails = [
  'ctrl-z-tempo-sotterraneo-ritmo-umano', 'punto-critico-quattordici-castelletto-art-fest',
  'discografica-romana', 'arrakis'
];
const retiredDetails = {
  '/magazine': ['diario-di-una-sessione', 'una-catena-per-la-voce', 'mappe-di-ascolto',
    'tre-giorni-in-studio', 'arrangiare-per-sottrazione', 'ascoltare-insieme'],
  '/events': ['ascolti-in-sala', 'studio-aperto']
};
const publicRoutes = new Set([
  '/', ...navigation, '/contact', ...productionRoutes,
  ...['marco-russo', 'neel', 'numa-e-i-numeri-a-caso', 'quattordici', 'yuman', 'ospite-a', 'collaborazione-a']
    .map((slug) => '/artists/' + slug),
  ...magazineDetails.map((slug) => '/magazine/' + slug),
  ...eventDetails.map((slug) => '/events/' + slug)
]);

const request = (path, options) => fetch(new URL(path, base), { redirect: 'manual', ...options });

test('Build contains only the public route modules, runtime assets and the authorized Worker binding', async () => {
  const stage = new URL('../src/staging/', import.meta.url);
  const config = JSON.parse(await readFile(new URL('wrangler.jsonc', stage), 'utf8'));
  assert.deepEqual(config, {
    name: 'discografica-romana-staging',
    main: '.svelte-kit/cloudflare-worker/_worker.js',
    compatibility_date: '2026-12-02',
    workers_dev: true,
    preview_urls: false,
    send_metrics: false,
    observability: { enabled: false },
    assets: { directory: '.svelte-kit/cloudflare', binding: 'ASSETS' }
  });

  const worker = await readFile(new URL(config.main, stage), 'utf8');
  const { manifest } = await import(new URL('.svelte-kit/cloudflare-tmp/manifest.js', stage));
  const routeIds = manifest._.routes.map(({ id }) => id);
  assert.deepEqual(routeIds.sort(), [
    '/', ...navigation, '/contact', '/artists/[slug]', '/events/[slug]', '/magazine/[slug]', '/services/[slug]'
  ].sort());
  assert.deepEqual(manifest._.server_assets, {});

  const assets = new URL(config.assets.directory + '/', stage);
  const files = await readdir(assets, { recursive: true, withFileTypes: true });
  const looseAssets = files.filter((entry) => entry.isFile() && !/[\\/]_app(?:[\\/]|$)/.test(entry.parentPath));
  assert.deepEqual(looseAssets.map((entry) => entry.name).sort(), [
    '.assetsignore', '_headers', 'AMTripoli-Regular.woff', 'OFL-Barlow-Condensed.txt', 'hero-poster.jpg', 'logo.png', 'robots.txt'
  ].sort());
  const privateCode = /supabase|signInWithPassword|\/auth\/v1\/token|\/rest\/v1\/|google-analytics|googletagmanager|cloudflareinsights/i;
  assert.doesNotMatch(worker, privateCode);
  const serverFiles = await readdir(new URL('.svelte-kit/output/server/', stage), { recursive: true, withFileTypes: true });
  for (const entry of [...files, ...serverFiles].filter((entry) => entry.isFile() && /\.(?:js|css)$/.test(entry.name))) {
    assert.doesNotMatch(await readFile(join(entry.parentPath, entry.name), 'utf8'), privateCode, entry.name);
  }
});

test('Worker serves public routes with noindex and rejects private routes and writes', async () => {
  const root = await request('/');
  assert.equal(root.status, 200);
  assert.match(await root.text(), /Collettivo musicale indipendente/);
  assert.match(root.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);
  assert.equal(root.headers.get('cache-control'), 'no-store');

  const contact = await request(ask);
  assert.equal(contact.status, 200);
  assert.match(contact.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);
  assert.equal(contact.headers.get('cache-control'), 'no-store');
  assert.match(await contact.text(), /Raccontaci/);

  const robots = await request('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('x-robots-tag') ?? '', /\bnoindex\b/);
  assert.match(await robots.text(), /^User-agent: \*\r?\nDisallow: \//);

  for (const [index, slugs] of Object.entries(retiredDetails)) {
    for (const slug of slugs) {
      const path = `${index}/${slug}`;
      const response = await request(path);
      assert.equal(response.status, 301, path);
      assert.equal(response.headers.get('location'), index, path);
      assert.match(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/, path);
    }
    assert.equal((await request(index)).status, 200, index);
  }

  for (const path of [
    '/login', '/login/__data.json', '/register', '/signup', '/admin',
    '/admin/__data.json', '/admin/artists', '/auth/callback', '/auth/v1/token',
    '/api', '/api/contact', '/api/auth', '/rest/v1/artists',
    '/artists/unknown', '/services/unknown', '/magazine/unknown', '/events/unknown',
    '/sitemap.xml', '/.env', '/.dev.vars', '/video/discograficaromana.code-workspace',
    '/video/1920x1080_orange2.mp4', '/images/1.png'
  ]) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
    assert.match(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/, path);
  }

  for (const path of ['/', '/contact', ...productionRoutes, '/login', '/register', '/admin', '/api/contact', '/auth/callback']) {
    const response = await request(path, { method: 'POST' });
    assert.equal(response.status, 405, path);
    assert.equal(response.headers.get('allow'), 'GET, HEAD', path);
  }
});

test('Public navigation, direct entry, reload, anchors and production CTAs work at 1440 and 390 px', async () => {
  const browser = await chromium.launch({ channel: process.env.CONTACT_TEST_CHANNEL });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.setDefaultTimeout(5000);
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
      });
      page.on('request', (request) => {
        if (new URL(request.url()).origin !== base.origin || request.method() !== 'GET') {
          problems.push(`${request.method()} ${request.url()}`);
        }
      });
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
        if (!/\bnoindex\b/.test(response.headers()['x-robots-tag'] ?? '')) {
          problems.push(`Missing noindex: ${response.url()}`);
        }
      });

      try {
        await page.goto(base.href);
        const menu = page.getByRole('navigation', { name: 'Navigazione principale' });
        if (width === 390) {
          await page.getByRole('button', { name: 'Menu', exact: true }).focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.getByRole('button', { name: 'Chiudi', exact: true }).getAttribute('aria-expanded'), 'true');
        }
        const hrefs = (links) => links.evaluateAll((items) => items.map((item) => item.getAttribute('href')));
        assert.deepEqual(await hrefs(menu.getByRole('link')), [...navigation, '/contact']);
        assert.deepEqual(await hrefs(page.locator('footer nav a')), navigation);
        assert.equal(await page.locator('footer a[href="/contact"]').count(), 1);
        await menu.getByRole('link', { name: 'Spazi' }).click();
        await page.waitForURL(new URL('/studios', base).href);
        await page.locator('#muziki-factory').waitFor();
        await page.locator('footer a[href="/about"]').click();
        await page.waitForURL(new URL('/about', base).href);
        assert.equal(await page.locator('.profiles article').count(), 14);
        assert.equal(await page.locator('.profiles').getByText('ARTIST', { exact: true }).count(), 5);

        const anchors = new Map();
        const links = new Set();
        for (const path of publicRoutes) {
          const response = await page.goto(new URL(path, base).href);
          assert.equal(response.status(), 200, path);
          assert.match(response.headers()['x-robots-tag'] ?? '', /\bnoindex\b/, path);
          assert.equal((await page.reload()).status(), 200, path);
          await page.locator('main h1').waitFor();
          const findings = await page.evaluate(async () => {
            await document.fonts.ready;
            const images = await Promise.all([...document.images].map(async (image) => {
              image.loading = 'eager';
              return image.decode().then(() => null, () => image.src);
            }));
            return {
              overflow: document.documentElement.scrollWidth > innerWidth,
              brokenImages: images.filter(Boolean),
              ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
              internalLinks: [...document.links].filter((link) => link.origin === location.origin).map((link) => link.href)
            };
          });
          assert.equal(findings.overflow, false, `${path} at ${width}px`);
          assert.deepEqual(findings.brokenImages, [], path);
          anchors.set(path, new Set(findings.ids));
          for (const link of findings.internalLinks) links.add(link);

          if (path === '/') {
            assert.equal(await page.locator('.artist-grid article').count(), 5);
            const main = page.getByRole('main');
            const magazine = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Dal Magazine', exact: true }) });
            const events = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Eventi', exact: true }) });
            assert.equal(await magazine.getByRole('heading', { name: 'Memoriter', exact: true }).count(), 1);
            assert.deepEqual(await hrefs(magazine.locator('a[href^="https://"]')), [
              'https://www.instagram.com/memoriter_13/', 'https://www.youtube.com/@Memoriter_13/videos',
              'https://soundcloud.com/memoriter-13'
            ]);
            assert.equal(await magazine.locator('time').count(), 0);
            assert.deepEqual(await hrefs(events.locator('a[href^="/events/"]')), [
              '/events/punto-critico-quattordici-castelletto-art-fest', '/events/arrakis'
            ]);
            assert.deepEqual(await events.locator('time').evaluateAll((items) => items.map((item) => item.dateTime)),
              ['2026-11-08', '2026-10-18']);
          }
          if (path === '/artists') {
            const profiles = page.locator('.artist-feature');
            assert.equal(await profiles.count(), 5);
            for (const profile of await profiles.all()) {
              assert.equal(await profile.locator('a[href^="https://www.instagram.com/"]').count(), 1);
              assert.equal(await profile.locator('a[href^="https://open.spotify.com/artist/"]').count(), 1);
            }
          }
          if (path === '/services') {
            const areas = page.locator('details[data-production]');
            assert.equal(await areas.count(), 6);
            assert.equal(await page.locator('details[open]').count(), 0);
            for (const area of await areas.all()) {
              await area.locator('summary').focus();
              await page.keyboard.press('Enter');
              await area.getByRole('link', { name: 'Scopri di più' }).waitFor();
              await area.getByRole('link', { name: 'Contattaci' }).waitFor();
            }
            assert.equal(await page.locator('details[open]').count(), 6);
          }
          if (productionRoutes.includes(path)) {
            await page.locator('a[href="#richiesta"]').click();
            await page.locator('#richiesta #contact-path-title:focus').waitFor();
            assert.equal(new URL(page.url()).hash, '#richiesta');
          }
        }

        for (const href of links) {
          const { pathname, searchParams, hash } = new URL(href);
          assert.ok(publicRoutes.has(pathname), href);
          if (hash) assert.ok(anchors.get(pathname).has(decodeURIComponent(hash.slice(1))), href);
          if (pathname === '/contact' && searchParams.has('richiesta')) {
            assert.ok(choices.includes(searchParams.get('richiesta')), href);
          }
        }
        assert.deepEqual(problems, [], `${width}px`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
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
      const marker = 'StagingTestMarker';
      try {
        await page.goto(new URL('/contact', base).href, { waitUntil: 'networkidle' });
        assert.equal(new URL(page.url()).pathname, '/contact');
        const links = selector.getByRole('link');
        assert.deepEqual(await links.evaluateAll((items) => items.map((item) =>
          new URL(item.href).searchParams.get('richiesta')
        )), choices);
        assert.equal(await page.locator('header a[href]').count(), 10);
        const logoImage = page.locator('header .dr-logo img');
        assert.equal(await logoImage.evaluate((img) => img.complete && img.naturalWidth > 0), true);
        const logoUrl = await logoImage.evaluate((img) => img.src);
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
          const direct = await page.goto(new URL(`/contact?richiesta=${id}`, base).href);
          assert.equal(direct.status(), 200, id);
          await page.locator('#contact-path-title:focus').waitFor();
          await button('Torna alle esigenze').click();
          await choice.and(page.locator(':focus')).waitFor();
        }

        await page.goto(new URL(ask, base).href);
        await page.locator('#contact-path-title:focus').waitFor();
        const progress = page.getByRole('progressbar', { name: 'Avanzamento della compilazione' });
        const profile = page.locator('#contact-section-profile');
        const review = page.locator('#contact-section-summary');
        assert.equal(await progress.getAttribute('aria-valuetext'), '0 di 2 sezioni completate');
        assert.equal(await review.isDisabled(), true);
        assert.equal(await page.locator('#contact-section-summary-status').innerText(), 'Disponibile al termine della compilazione.');
        await profile.press('Enter');
        assert.equal(await field('email').isVisible(), true);
        assert.equal(await field('email').isDisabled(), true);
        assert.equal(await page.locator('#contact-section-profile-body button[type="submit"]').count(), 0);
        assert.equal(await page.locator('#contact-section-request').getAttribute('aria-expanded'), 'true');
        await profile.press('Enter');
        await page.getByRole('radio', { name: "Ho un'altra richiesta", exact: true }).check();
        await field('idea').fill(marker);
        await button('Torna alle esigenze').click();
        await button('Continua la compilazione').click();
        assert.equal(await field('idea').inputValue(), marker);
        await button('Continua').click();
        await profile.and(page.locator(':focus')).waitFor();
        assert.equal(await progress.getAttribute('aria-valuetext'), '1 di 2 sezioni completate');
        await field('name').fill(marker);
        await field('email').fill('staging-marker@example.test');
        await button('Rivedi il messaggio').click();
        await review.and(page.locator(':focus')).waitFor();
        assert.equal(await review.isEnabled(), true);
        assert.equal(await page.getByText('Disponibile al termine della compilazione.', { exact: true }).count(), 0);
        assert.equal(await progress.getAttribute('aria-valuetext'), '2 di 2 sezioni completate');
        await page.locator('.contact-summary').getByText(marker, { exact: true }).first().waitFor();
        await button('Invia il tuo messaggio').click();
        await completion.and(page.locator(':focus')).waitFor();
        await page.waitForURL(new URL('/contact', base).href);
        await page.getByRole('link', { name: 'Torna alla home', exact: true }).click();
        await page.waitForURL(base.href);
        await page.locator('main h1').waitFor();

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
