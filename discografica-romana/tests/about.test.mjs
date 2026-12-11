import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = process.env.ABOUT_TEST_URL ?? 'http://127.0.0.1:4178';
const screenshotDir = process.env.ABOUT_SCREENSHOTS;
const residents = {
  'quattordici': 'MZK Lab',
  'yuman': 'Leave Music',
  'numa-e-i-numeri-a-caso': 'MZK Lab',
  'marco-russo': 'MZK Lab'
};
const neel = 'Neel';
const artistSlugs = ['marco-russo', 'neel', 'numa-e-i-numeri-a-caso', 'quattordici', 'yuman'];
const coFounder = 'Cofondatore · Spazio Disponibile';
const neelTitle = 'Artista e mastering engineer';
const mentorship = 'Mentorship per piccoli gruppi di 3–4 partecipanti';
const yumanInstagram = 'https://www.instagram.com/yumanmusic/';
const entrances = [
  ['/contact?richiesta=progetto-musicale', 'Parliamone'],
  ['/contact?richiesta=collaborazione', 'Collaborazioni']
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
        '21 / 9', '16 / 9', ...Array(14).fill('3 / 4'), '21 / 9', '4 / 3', '4 / 3'
      ]);
      if (screenshotDir) {
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(screenshotDir, `about-${width}.png`), fullPage: true });
        await page.locator('#chi-fa-parte-di-dr').screenshot({ path: join(screenshotDir, `directory-${width}.png`) });
      }

      const links = await main.getByRole('link').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href')).filter((href) => href.startsWith('/')));
      const expected = [
        '/services', ...artistSlugs.map((slug) => '/artists/' + slug),
        '/studios#muziki-factory', '/artists', '/magazine', '/events', ...entrances.map(([href]) => href)
      ];
      assert.deepEqual(links.filter((href) => !href.startsWith('/studios#') || href === '/studios#muziki-factory')
        .filter((href) => href !== '/about#micol-salomone'), expected);
      for (const href of links.filter((value) => !value.startsWith('/contact'))) {
        assert.equal((await page.request.get(new URL(href, base).href)).status(), 200, href);
      }

      await open(page, '/about#rete');
      const network = page.locator('#rete');
      assert.equal(await network.locator('.dr-resource-list').getByRole('listitem').count(), 12);
      await network.getByRole('heading', { name: 'MZK Lab', exact: true }).waitFor();
      await network.getByText('Etichetta discografica, produzione discografica ed editoria musicale.').waitFor();
      const distributor = network.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Space Cadets', exact: true }) });
      await distributor.getByText('Distribuzione discografica', { exact: true }).waitFor();
      assert.match(await distributor.innerText(), /distribuzione fisica di musica elettronica indipendente/i);
      await page.locator('#marco-gargani').getByText('Fondatore · MZK Lab').waitFor();
      for (const slug of ['cristian-buccioli', 'luca-giordano']) {
        await page.locator('#' + slug).getByText('Referente per falegnameria e scenografia', { exact: true }).waitFor();
      }
      const micol = page.locator('#micol-salomone');
      assert.match(await micol.innerText(), /UI\/UX design per siti web e applicazioni.*accessibilità digitale.*grafica/s);
      assert.doesNotMatch(await micol.innerText(), /Replay|ditta individuale/i);
      assert.equal(await micol.getByRole('link', { name: 'Studio video, grafica e web' }).getAttribute('href'),
        '/studios#studio-video-grafica-web');
      assert.deepEqual(await network.locator('a[href^="/studios#"]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href'))), [
        '/studios#studio-video-grafica-web', '/studios#area-tecnica-multifunzione',
        '/studios#muziki-factory'
      ]);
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

      for (const [path, name] of [['/', 'home'], ['/artists', 'artists']]) {
        await open(page, path);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (screenshotDir) {
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({ path: join(screenshotDir, `${name}-${width}.png`), fullPage: true });
        }
        assert.equal(await main.locator('a a, a button, button a, button button').count(), 0);
      }

      const features = main.locator('.artist-feature');
      assert.equal(await features.count(), 5);
      for (const feature of await features.all()) {
        const [photo, heading] = await Promise.all([
          feature.locator('.placeholder').boundingBox(),
          feature.getByRole('heading', { level: 2 }).boundingBox()
        ]);
        assert.ok(Math.abs(photo.width / photo.height - 3 / 4) < .01);
        assert.equal(heading.x > photo.x, width === 1440);
        assert.equal(heading.y > photo.y + photo.height, width === 390);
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
    const directory = page.getByRole('main').locator('.profiles');
    assert.equal(await directory.getByRole('article').count(), 14);
    assert.deepEqual(await directory.locator('article').filter({ has: page.getByText('ARTIST', { exact: true }) }).locator('h3').allTextContents(),
      ['Marco Russo', 'Neel', 'Nùma e i Numeri a Caso', 'Quattordici', 'Yuman']);
    assert.equal(await directory.getByText('ARTIST', { exact: true }).count(), 5);
    const names = await directory.getByRole('heading', { level: 3 }).allTextContents();
    assert.deepEqual(names, [...names].sort(new Intl.Collator('it').compare));
    assert.equal(await directory.getByRole('heading', { name: neel, exact: true }).count(), 1);
    assert.equal(await directory.locator(`a[href="${yumanInstagram}"]`).count(), 1);
    assert.equal(await directory.locator('a[href^="https://"]:not([href*="instagram.com/"]):not([href*="linkedin.com/"])').count(), 0);
    assert.equal(await directory.locator('a a, a button, button a, button button').count(), 0);
    for (const [slug, label] of Object.entries(residents)) {
      const card = page.getByRole('article').filter({ has: page.locator(`a[href="/artists/${slug}"]`) });
      assert.deepEqual(await card.locator('dd').allTextContents(), ['Resident', label]);
    }
    const neelCard = page.getByRole('article').filter({ has: page.getByRole('heading', { name: neel, exact: true }) });
    await neelCard.getByText('Giuseppe Tillieci', { exact: true }).waitFor();
    assert.match(await neelCard.locator('dl').innerText(), /Artista del collettivo/);
    assert.doesNotMatch(await neelCard.locator('dl').innerText(), /Resident|Etichetta/);
    await neelCard.getByText(neelTitle, { exact: true }).waitFor();
    assert.match(await neelCard.locator('dl').innerText(), new RegExp('Formazione, ' + mentorship + ', Consulenza'));
    assert.doesNotMatch(await neelCard.innerText(), /Distribuzione discografica|Tecnico del suono/i);
    await neelCard.getByText(coFounder, { exact: true }).waitFor();

    await open(page, '/artists');
    const features = page.getByRole('main').locator('.artist-feature');
    assert.equal(await features.count(), 5);
    assert.equal(await features.getByText('ARTIST', { exact: true }).count(), 0);
    for (const [index, name] of ['Marco Russo', 'Giuseppe Tillieci', 'Lorenzo Pompili', 'Aurelia Parisse', 'Yuri Santos Tavares Carloia'].entries()) {
      assert.equal(await features.nth(index).getByText(name, { exact: true }).count(), 1);
    }
    assert.deepEqual(await features.getByRole('heading', { level: 2 }).allTextContents(),
      ['Marco Russo', 'Neel', 'Nùma e i Numeri a Caso', 'Quattordici', 'Yuman']);
    await features.nth(1).getByText(neelTitle, { exact: true }).waitFor();
    assert.equal(await features.nth(1).getByText(coFounder, { exact: true }).count(), 0);
    const allowedLinkCounts = [9, 10, 8, 6, 6];
    for (const [index, feature] of (await features.all()).entries()) {
      assert.equal(await feature.locator('a[href^="https://"]').count(), allowedLinkCounts[index]);
      assert.equal(await feature.locator(`a[href="/artists/${artistSlugs[index]}"]`).count(), 1);
    }
    assert.equal(await features.locator(`a[href="${yumanInstagram}"]`).count(), 1);
    assert.equal(await features.locator('a[href*="yumanofficial"], a[href*="tiktok.com"], a[href*="facebook.com/quattordicialettere"], a[href*="yumanmusicofficial"], a[href*="/156716146"], a[href*="/4913053"], a[href*="music.apple.com/us/artist/neel"]').count(), 0);
    await features.getByRole('link', { name: /YouTube — Nùma Topic/ }).waitFor();
    await features.getByRole('link', { name: /Mosche — videoclip su MZK Lab/ }).waitFor();
    const yumanLink = features.getByRole('link', { name: 'Instagram — Yuman', exact: true });
    const totalLinks = await page.getByRole('link').count();
    for (let tab = 0; tab < totalLinks + 5; tab++) {
      await page.keyboard.press('Tab');
      if (await yumanLink.evaluate((node) => node === document.activeElement)) break;
    }
    assert.equal(await yumanLink.evaluate((node) => node.matches(':focus-visible')), true);
    await page.getByRole('link', { name: 'Profilo artista — Neel', exact: true }).click();
    await page.getByRole('heading', { level: 1, name: neel }).waitFor();
    const neelProfile = page.getByRole('main');
    await neelProfile.getByText(neelTitle, { exact: true }).waitFor();
    assert.match(await neelProfile.locator('dl').innerText(), new RegExp('Formazione, ' + mentorship + ', Consulenza'));
    assert.doesNotMatch(await neelProfile.locator('dl').innerText(), /Enisslab|post-produzione|Spazio Disponibile|Resident/i);
    const bio = await neelProfile.locator('section').filter({ has: page.getByRole('heading', { name: 'Presentazione', exact: true }) }).innerText();
    assert.match(bio, /sound engineer.*fondato Enisslab.*post-produzione, nel mix e nel mastering/);
    assert.match(bio, /Donato Dozzy.*Spazio Disponibile.*Movimento EP/);
    assert.doesNotMatch(await neelProfile.innerText(), /Distribuzione discografica|Tecnico del suono/i);
    for (const [slug, label] of Object.entries(residents)) {
      await open(page, '/artists/' + slug);
      assert.equal(await page.getByRole('main').locator('dd').innerText(), label);
    }
    await open(page, '/artists/yuman');
    assert.equal(await page.getByRole('main').locator(`a[href="${yumanInstagram}"]`).count(), 1);

    await open(page, '/');
    const homeArtists = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Artisti', exact: true, level: 2 }) });
    assert.equal(await homeArtists.getByText('ARTIST', { exact: true }).count(), 0);
    assert.equal(await homeArtists.getByText('Giuseppe Tillieci', { exact: true }).count(), 0);
    assert.equal(await homeArtists.getByText('Resident', { exact: true }).count(), 4);
    assert.equal(await homeArtists.getByText('Artista del collettivo', { exact: true }).count(), 1);
    await homeArtists.getByText(neelTitle, { exact: true }).waitFor();
    assert.deepEqual(await homeArtists.locator('a[href^="/artists/"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href'))), artistSlugs.map((slug) => '/artists/' + slug));
    assert.equal(await homeArtists.locator(`a[href="${yumanInstagram}"]`).count(), 1);
    assert.equal(await homeArtists.locator('a[href^="https://"]:not([href*="instagram.com/"])').count(), 0);
    await page.getByRole('heading', { name: 'MZK Lab', exact: true }).waitFor();
  } finally {
    await page.close();
  }
});
