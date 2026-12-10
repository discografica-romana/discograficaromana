import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = new URL(process.env.CONTACT_TEST_URL ?? 'http://127.0.0.1:4178');
const screens = process.env.CONTACT_SCREENSHOTS;
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.CONTACT_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

const phases = ['idea', 'writing', 'written', 'demo', 'recording', 'recorded', 'mixed', 'mastered', 'published', 'varied', 'unknown'];
const routes = [
  ['/services/project-development', 'assessment'], ['/residencies', 'residency'], ['/services/vinile', 'vinyl'],
  ['/services/produzione-musicale', 'audio'], ['/services/foto-video-live-session', 'visual'],
  ['/services/distribuzione-uscita', 'distribution'], ['/services/eventi-progetti-culturali', 'event']
];
const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, id) => page.locator('#contact-field-public-' + id);
const module = (page, id) => page.locator('#public-module-' + id);
const section = (page, id) => page.locator('#contact-section-' + id);
const open = (page, path = '/contact') => page.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
const stage = (page, id) => page.locator('input[name="contact-field-public-project-phase"][value="' + id + '"]');
const selected = (page) => page.locator('input[id^=public-module-]:checked').evaluateAll((choices) => choices.map(({ value }) => value));
const completion = (page) => page.getByRole('heading', { name: 'Compilazione completata.' });

async function screenshot(page, file) {
  if (!screens) return;
  await mkdir(screens, { recursive: true });
  await page.screenshot({ path: join(screens, file), animations: 'disabled' });
}

async function scenario(width, run) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally { await page.context().close(); }
}

async function contacts(page) {
  await field(page, 'contact-name').fill('DrSyntheticMarker');
  await field(page, 'contact-email').fill('dr-marker@example.test');
}

async function checkLayout(page) {
  assert.deepEqual(await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
    return { fits: document.documentElement.scrollWidth <= innerWidth, uniqueIds: new Set(ids).size === ids.length };
  }), { fits: true, uniqueIds: true });
}

for (const width of [1440, 390]) {
  test('assessment, optional modules, completion and privacy at ' + width, () => scenario(width, async (page) => {
    const traffic = [];
    page.on('request', (request) => traffic.push([request.url(), request.method(), request.postData()]));
    await open(page);
    const group = page.getByRole('group', { name: /A che punto si trova il tuo progetto musicale/ }).first();
    await group.waitFor();
    assert.deepEqual(await group.getByRole('radio').evaluateAll((items) => items.map(({ value }) => value)), phases);
    assert.equal(await group.getByRole('radio', { checked: true }).count(), 0);
    for (const label of ['Preferisco parlarne direttamente', 'La mia richiesta non riguarda un progetto musicale']) {
      assert.equal(await group.getByRole('button', { name: label }).evaluate((shortcut) => {
        const firstAnswer = shortcut.closest('fieldset').querySelector('input[type="radio"]');
        return Boolean(shortcut.compareDocumentPosition(firstAnswer) & Node.DOCUMENT_POSITION_FOLLOWING);
      }), true);
    }
    for (const name of ['Sviluppo', 'Produzione', 'Finalizzazione e uscita', 'Altre situazioni']) {
      assert.equal(await group.getByRole('group', { name, exact: true }).count(), 1);
    }
    await checkLayout(page);
    await screenshot(page, 'contatti-' + width + '.png');
    await stage(page, 'idea').focus();
    await page.keyboard.press('Space');
    assert.equal(await stage(page, 'idea').isChecked(), true);
    for (const id of phases) await stage(page, id).check();
    await stage(page, 'mastered').check();
    const visible = await page.locator('input[id^=public-module-]:visible').evaluateAll((nodes) => nodes.map(({ value }) => value));
    assert.deepEqual(visible, ['vinyl', 'distribution', 'design', 'photo', 'video', 'promotion', 'live']);
    assert.deepEqual(await selected(page), []);
    await section(page, 'possibilities').focus();
    await section(page, 'possibilities').evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
    await screenshot(page, 'possibilita-master-' + width + '.png');

    await page.getByText('Esplora altre attività', { exact: true }).click();
    await module(page, 'mix').check();
    await module(page, 'mix').and(page.locator(':focus')).waitFor();
    await module(page, 'design').check();
    await module(page, 'video').check();
    await module(page, 'distribution').check();
    await page.getByRole('checkbox', { name: 'Live session', exact: true }).check();
    const headings = page.locator('.public-module h4');
    assert.deepEqual(await headings.allTextContents(), ['Grafica e identità visiva', 'Video e live session', 'Pubblicazione e distribuzione']);
    await headings.first().evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
    await screenshot(page, 'approfondimenti-' + width + '.png');
    await contacts(page);
    await button(page, 'Preferisco parlarne direttamente').click();
    await section(page, 'contact').and(page.locator(':focus')).waitFor();
    assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
    assert.equal(await section(page, 'project').getAttribute('aria-expanded'), 'false');
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    assert.equal(await stage(page, 'mastered').isChecked(), true);
    await section(page, 'project').click();
    await section(page, 'possibilities').click();
    await stage(page, 'writing').check();
    assert.deepEqual(await selected(page), ['mix', 'design', 'video', 'distribution']);
    await module(page, 'video').uncheck();
    assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).count(), 0);
    await module(page, 'video').check();
    assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).isChecked(), true);
    await contacts(page);
    await page.getByText('Rivedi le risposte', { exact: true }).click();
    assert.match(await page.locator('.public-review').nth(1).innerText(), /Editing e mix[\s\S]*Live session/);
    await button(page, 'Richiedi un primo confronto').click();
    await completion(page).and(page.locator(':focus')).waitFor();
    assert.equal(await page.getByText('La richiesta non è stata inviata.', { exact: true }).count(), 1);
    await button(page, 'Compila una nuova richiesta').click();
    await button(page, 'Preferisco parlarne direttamente').click();
    await section(page, 'contact').and(page.locator(':focus')).waitFor();
    assert.deepEqual(await selected(page), []);
    assert.equal(await stage(page, 'idea').isVisible(), false);
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    await screenshot(page, 'recapiti-diretti-' + width + '.png');
    await section(page, 'project').click();
    await stage(page, 'idea').waitFor();
    await section(page, 'possibilities').click();
    await page.getByText('Esplora altre attività', { exact: true }).waitFor();
    await section(page, 'possibilities').click();
    await field(page, 'contact-email').waitFor();
    assert.equal(await field(page, 'contact-email').inputValue(), '');
    await contacts(page);
    await button(page, 'Richiedi un primo confronto').click();
    await completion(page).waitFor();
    assert.ok(traffic.every(([url, method, data]) => method === 'GET' && data === null &&
      !/DrSyntheticMarker|dr-marker@example\.test/i.test(decodeURIComponent(url))));
    assert.deepEqual(await page.context().cookies(), []);
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
    assert.ok(!(await page.evaluate(() => JSON.stringify(sessionStorage) + JSON.stringify(history.state))).includes('DrSyntheticMarker'));
  }));

  test('all seven embedded entry points and contextual focus at ' + width, () => scenario(width, async (page) => {
    for (const [path, kind] of routes) {
      await open(page, path);
      assert.equal(await page.locator('#richiesta').count(), 1);
      const cta = page.locator('a[href="#richiesta"]');
      if (kind === 'vinyl') assert.equal((await cta.textContent()).trim(), 'Parliamo del tuo vinile');
      await cta.click();
      await page.locator('#contact-path-title:focus').waitFor();
      assert.equal(new URL(page.url()).hash, '#richiesta');
      assert.ok(await page.locator('#contact-path-title').evaluate((title) =>
        title.getBoundingClientRect().top >= document.querySelector('.dr-header').getBoundingClientRect().bottom - 1));
      await checkLayout(page);
      if (['residency', 'vinyl', 'distribution'].includes(kind)) assert.deepEqual(await selected(page), [kind]);
      if (kind === 'assessment') assert.equal(await stage(page, 'idea').isVisible(), true);
      if (kind === 'event') assert.equal(await page.getByRole('radio', { name: 'Workshop', exact: true }).isVisible(), true);
      if (kind === 'audio') {
        assert.equal(await module(page, 'mix').isVisible(), true);
        assert.equal(await module(page, 'mix').isChecked(), false);
      }
      if (kind === 'visual') {
        assert.equal(await module(page, 'photo').isVisible(), true);
        assert.equal(await field(page, 'contact-email').isEnabled(), true);
      }
      if (kind === 'vinyl') {
        assert.equal(await page.locator('#contact-field-pressing').count(), 0);
        await screenshot(page, 'vinile-incorporato-' + width + '.png');
      }
    }
  }));
}

test('historical parameters, contextual changes, cancellation and browser history', () => scenario(1440, async (page) => {
  await open(page, '/contact?richiesta=produzione&attivita=mix&attivita=mastering&attivita=editing&attivita=%ZZ');
  assert.deepEqual(await selected(page), ['mix', 'mastering']);
  assert.equal(await page.locator('#contact-field-rough-mix').count(), 0);
  await open(page, '/contact?richiesta=audiovisivo&tipo=shooting&tipo=live-session&tipo=bogus');
  assert.deepEqual(await selected(page), ['photo', 'video']);
  assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).isChecked(), true);
  await module(page, 'photo').uncheck();
  await contacts(page);
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.id = 'test-context-link';
    link.href = '/contact?richiesta=audiovisivo&tipo=event';
    link.textContent = 'Altro contesto';
    document.querySelector('main').prepend(link);
  });
  const link = page.locator('#test-context-link');
  await link.click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await link.and(page.locator(':focus')).waitFor();
  assert.match(page.url(), /live-session/);
  assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
  await link.click();
  await button(page, 'Cambia contesto').click();
  await page.waitForURL(/tipo=event$/);
  assert.deepEqual(await selected(page), ['video']);
  assert.equal(await page.getByRole('checkbox', { name: 'Documentazione di un evento', exact: true }).isChecked(), true);

  await page.evaluate(() => history.back());
  await dialog.waitFor();
  await button(page, 'Continua a compilare').click();
  assert.match(page.url(), /tipo=event$/);
  await page.evaluate(() => history.back());
  await button(page, 'Cambia contesto').click();
  await page.waitForURL(/live-session/);
  assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
  await page.evaluate(() => history.forward());
  await button(page, 'Cambia contesto').click();
  await page.waitForURL(/tipo=event$/);
  await open(page, '/contact?richiesta=%ZZ&attivita=mix&tipo=event');
  assert.deepEqual(await selected(page), []);
  assert.equal(await stage(page, 'idea').isVisible(), true);
  assert.equal(await page.locator('.contact-selector,.contact-choice-title').count(), 0);
}));

test('studio preference protects the draft and is independent of every module', () => scenario(390, async (page) => {
  await open(page, '/services/produzione-musicale');
  const studio = (name) => page.getByRole('button', { name: 'Preferisco questo studio: ' + name, exact: true });
  await studio('Quiet Chaos').click();
  const preference = page.getByRole('group', { name: /Preferenza sullo studio/ });
  assert.equal(await preference.getByRole('radio', { name: 'Quiet Chaos' }).isChecked(), true);
  assert.deepEqual(await selected(page), []);
  await contacts(page);
  await section(page, 'possibilities').click();
  await studio('Bimbo Records').click();
  await button(page, 'Continua a compilare').click();
  assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('input[name="contact-field-public-production-studio-preference"][value="quiet-chaos"]').isChecked(), true);
  await studio('Bimbo Records').click();
  await button(page, 'Cambia preferenza').click();
  await page.locator('#contact-field-public-production-studio-preference:focus').waitFor();
  assert.equal(await preference.getByRole('radio', { name: 'Bimbo Records' }).isChecked(), true);
  assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
  await button(page, 'Rimuovi preferenza sullo studio').click();
  assert.equal(await preference.getByRole('radio', { checked: true }).count(), 0);
  assert.deepEqual(await selected(page), []);
}));

test('switching between service detail slugs discards the abandoned draft', () => scenario(1440, async (page) => {
  await open(page, '/services/produzione-musicale#richiesta');
  await contacts(page);
  const destination = page.locator('a[href="/services/vinile"]').first();
  await destination.click();
  await page.getByRole('dialog').waitFor();
  await button(page, 'Esci e abbandona le modifiche').click();
  await page.waitForURL(new URL('/services/vinile', base).href);
  assert.deepEqual(await selected(page), ['vinyl']);
  assert.equal(await field(page, 'contact-name').inputValue(), '');
  assert.equal(await page.locator('#contact-path-title:focus').count(), 0);
}));

test('synthetic alternatives, main calls to action and exit protection', () => scenario(1440, async (page) => {
  for (const [route, destination] of [
    ['/', '/contact?richiesta=progetto-musicale'], ['/about', '/contact?richiesta=collaborazione'],
    ['/studios', '/contact?richiesta=studi&esigenza=visit'], ['/events', '/contact?richiesta=evento'],
    ['/events/arrakis', '/contact?richiesta=evento']
  ]) {
    await open(page, route);
    await page.locator('a[href="' + destination + '"]').first().click();
    await page.waitForURL(new URL(destination, base).href);
    assert.equal(await page.locator('.contact-selector').count(), 0);
  }
  await open(page, '/services');
  assert.equal(await page.locator('a[href^="/contact?richiesta="]').count(), 8);
  assert.equal(await page.locator('footer a[href="/contact"]').count(), 1);
  await open(page, '/contact?richiesta=altro');
  assert.equal(await page.getByRole('radio', { name: 'Editoriale', exact: true }).isVisible(), true);
  await contacts(page);
  await button(page, 'Completa la richiesta').click();
  await completion(page).waitFor();

  await open(page, '/contact?richiesta=studi&esigenza=malformed');
  await button(page, 'Utilizzare uno studio').click();
  assert.deepEqual(await selected(page), ['studio']);
  await button(page, 'Cambia esigenza').click();
  await button(page, 'Informazioni su spazi e strumentazione').click();
  await contacts(page);
  await button(page, 'Completa la richiesta').click();
  await completion(page).waitFor();

  await open(page);
  await button(page, 'La mia richiesta non riguarda un progetto musicale').click();
  await button(page, 'Altre informazioni').click();
  assert.equal(await stage(page, 'idea').count(), 0);
  await contacts(page);
  await button(page, 'Completa la richiesta').click();
  await field(page, 'information-note').and(page.locator(':focus')).waitFor();
  await field(page, 'information-note').fill('Messaggio sintetico');
  await screenshot(page, 'altre-informazioni.png');
  const home = page.locator('header a[href="/"]').first();
  await home.click();
  await page.getByRole('dialog').waitFor();
  await button(page, 'Continua a compilare').click();
  await home.and(page.locator(':focus')).waitFor();
  assert.equal(await field(page, 'information-note').inputValue(), 'Messaggio sintetico');
  await button(page, 'Completa la richiesta').click();
  await completion(page).waitFor();
}));
