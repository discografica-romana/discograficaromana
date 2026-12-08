import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { collectRequest, getPath, prepareRequest } from './contact-request.mjs';

const base = process.env.CONTACT_TEST_URL ?? 'http://127.0.0.1:4178';
const project = '/contact?richiesta=progetto-musicale';
const orientation = '/contact?richiesta=orientamento';

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.CONTACT_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function scenario(run, width = 1440, hasTouch = false) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

const open = (page, path = '/contact') => page.goto(new URL(path, base).href, { waitUntil: 'networkidle', timeout: 30000 });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor();
const field = (page, id) => page.locator('#contact-field-' + id);
const sectionTitle = (page, id) => page.locator('#contact-section-' + id);
const panel = (page, id) => page.locator('#contact-section-' + id + '-body');
async function showSection(page, id) {
  const title = sectionTitle(page, id);
  const expanded = page.locator('.contact-section-toggle[aria-expanded="true"]');
  const ids = await expanded.evaluateAll((items) => items.map((item) => item.id));
  for (const other of ids) {
    if (other !== 'contact-section-' + id) {
      await page.locator('#' + other).press('Enter');
    }
  }
  if (await title.getAttribute('aria-expanded') === 'false') await title.press('Enter');
  await panel(page, id).waitFor();
}
const fieldError = (page, id) => page.locator('#contact-field-' + id + '-error');
async function expectFieldError(page, id) {
  const control = field(page, id);
  await control.focus();
  await control.evaluate((node) => node.closest('.contact-section').querySelector('.contact-section-toggle')
    .focus({ preventScroll: true }));
  await fieldError(page, id).waitFor();
}
const status = (page, id) => page.locator('#contact-section-' + id + '-status').innerText();
const progress = (page, text) => page.getByRole('progressbar', {
  name: 'Avanzamento della compilazione', includeHidden: true
}).and(page.locator(`[aria-valuetext="${text}"]`)).waitFor({ state: 'attached' });
const choose = (page, label) => page.getByRole('radio', { name: label, exact: true }).click();
const activity = (page, label) => page.getByRole('checkbox', { name: label, exact: true }).check();
const selectorHeading = 'Che cosa vuoi realizzare?';
const returnLabel = 'Torna alle esigenze';
const returnPrompt = 'Vuoi tornare alla scelta delle esigenze?';
const exitPrompt = 'Vuoi abbandonare la richiesta?';
const continueDraft = 'Continua a compilare';
const abandonDraft = 'Esci e abbandona le modifiche';
const choice = (page, id) => page.locator('#contact-choice-' + id);
const confirmation = (page) => page.getByRole('dialog');

function travel(page, direction) {
  return page.evaluate((method) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('No history entry for ' + method)), 4000);
    window.addEventListener('popstate', () => { clearTimeout(timer); resolve(); }, { once: true });
    history[method]();
  }), direction);
}

async function absent(locator) {
  assert.equal(await locator.count(), 0);
}

async function focusIs(locator) {
  await locator.and(locator.page().locator(':focus')).waitFor();
}

async function belowHeader(locator) {
  assert.equal(await locator.evaluate((element) =>
    element.getBoundingClientRect().top >= document.querySelector('.dr-header').getBoundingClientRect().bottom
      && element.getBoundingClientRect().top < innerHeight
  ), true);
}

const contextualHeader = (page) => page.locator('.contact-header');
async function headerAtTop(page, name) {
  const header = contextualHeader(page);
  await header.waitFor();
  assert.equal(await header.locator('.contact-header-name').textContent(), name);
  const geometry = await header.evaluate((node) => {
    const { left, right, top } = node.getBoundingClientRect();
    const site = document.querySelector('.dr-header').getBoundingClientRect();
    return { position: getComputedStyle(node).position, aligned: Math.abs(top - site.bottom) < 1,
      fullWidth: Math.abs(left) < 1 && Math.abs(right - document.documentElement.clientWidth) < 1,
      noOverflow: document.documentElement.scrollWidth === document.documentElement.clientWidth,
      progress: node.querySelectorAll('progress').length, actions: node.querySelectorAll('button').length };
  });
  assert.deepEqual(geometry, { position: 'fixed', aligned: true, fullWidth: true, noOverflow: true, progress: 1, actions: 0 });
}

function passFormTitle(page) {
  return page.locator('#contact-path-title').evaluate((title) => {
    const threshold = document.querySelector('.dr-header').getBoundingClientRect().bottom;
    scrollBy(0, title.getBoundingClientRect().bottom - threshold + 5);
  });
}

async function selectorLayout(page) {
  await heading(page, selectorHeading);
  await absent(page.getByRole('heading', { name: 'Da dove iniziamo?' }));
  await absent(page.locator('.dr-contact-grid, .contact-flow'));
  const selector = page.getByRole('navigation', { name: selectorHeading });
  const links = selector.getByRole('link');
  assert.deepEqual(await links.evaluateAll((items) => items.map((item) => new URL(item.href).searchParams.get('richiesta'))), [
    'progetto-musicale', 'residenza', 'produzione', 'vinile', 'audiovisivo',
    'uscita', 'evento', 'studi', 'collaborazione', 'orientamento'
  ]);
  assert.deepEqual(await selector.locator('.contact-choice-title').allTextContents(), [
    'Sviluppare un progetto musicale', 'Una residenza artistica', 'Una produzione musicale',
    'Un disco in vinile', 'Foto, video e live session', "Un'uscita discografica",
    'Un evento o progetto culturale', 'Utilizzare o visitare gli studi',
    'Collaborare con Discografica Romana', 'Ho bisogno di orientamento'
  ]);
  assert.equal(await links.evaluateAll((items) => {
    const list = items[0].closest('ul');
    const width = list.getBoundingClientRect().width;
    return items.every((item) => Math.abs(item.getBoundingClientRect().width - width) < 1)
      && items.every((item, index) => !index || item.offsetTop > items[index - 1].offsetTop)
      && document.documentElement.scrollWidth <= innerWidth;
  }), true);
}

async function flowLayout(page) {
  await absent(page.locator('.contact-selector, .contact-choice, .dr-contact-grid'));
  assert.equal(await page.locator('.contact-flow').evaluate((flow) => {
    const bounds = flow.getBoundingClientRect();
    return bounds.width <= 960 && Math.abs(bounds.left - (innerWidth - bounds.right)) <= 1
      && document.documentElement.scrollWidth <= innerWidth;
  }), true);
}

async function hasText(page, value) {
  await page.getByText(value, { exact: true }).and(page.locator(':visible')).first().waitFor();
}

async function noPrototypeMessaging(page) {
  const formArea = page.locator('.contact-experience, .dr-request');
  await absent(formArea.getByText(/anteprima|dati di fantasia|campi di esempio|non verranno inviate|nessuna richiesta è stata inviata/i));
  await absent(formArea.locator('.dr-note, .contact-preview-note, .dr-request-status'));
}

async function completedRequest(page) {
  const screen = page.getByRole('region', { name: 'Richiesta inviata.' });
  const title = screen.getByRole('heading', { name: 'Richiesta inviata.' });
  await title.waitFor();
  await focusIs(title);
  await hasText(page, 'Grazie per averci contattato.');
  await hasText(page, 'Il nostro team valuterà la tua richiesta e ti ricontatterà per definire insieme i prossimi passi.');
  await absent(page.locator('.contact-flow, .contact-selector'));
  await absent(page.getByRole('heading', { name: 'Contatti', exact: true }));
  await absent(button(page, returnLabel));
  await absent(button(page, 'Torna al riepilogo'));
  assert.equal(await screen.getByRole('link', { name: 'Torna alla home' }).getAttribute('href'), '/');
  await screen.getByRole('button', { name: "Invia un'altra richiesta" }).waitFor();
  await noPrototypeMessaging(page);
  await page.waitForURL(new URL('/contact', base).href);
}

async function contact(page, name = 'Referente Demo') {
  await field(page, 'name').fill(name);
  await field(page, 'email').fill('referente@example.test');
}

async function contactFromProductions(page, id) {
  await open(page, '/services');
  const area = page.locator(`[data-production="${id}"]`);
  const toggle = area.locator('summary');
  if (await toggle.count()) await toggle.press('Enter');
  await area.getByRole('link', { name: 'Contattaci', exact: true }).click();
}

test('one full-width list, immediate keyboard entry and clean return', () => scenario(async (page) => {
  await open(page);
  await selectorLayout(page);
  const first = choice(page, 'progetto-musicale');
  await first.focus();
  await page.keyboard.press('Tab');
  await focusIs(choice(page, 'residenza'));
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await heading(page, 'Sviluppa il tuo progetto musicale.');
  await flowLayout(page);
  await focusIs(page.locator('#contact-path-title'));
  await absent(button(page, 'Indietro'));
  await button(page, returnLabel).click();
  await selectorLayout(page);
  await focusIs(first);
  assert.equal(page.url(), new URL('/contact', base).href);
  await open(page, '/contact?richiesta=sconosciuta');
  await selectorLayout(page);
}));

test('guided sections open on unlock without moving the viewport or focus', () => scenario(async (page) => {
  await open(page, project);
  const headers = page.locator('.contact-section-toggle');
  assert.deepEqual(await headers.evaluateAll((items) => items.map((item) => [
    document.getElementById(item.getAttribute('aria-labelledby')).textContent,
    item.getAttribute('aria-expanded'), item.disabled
  ])), [
    ['Conosciamoci', 'true', false], ['Raccontaci il progetto', 'false', false],
    ['Come possiamo contattarti?', 'false', false]
  ]);
  assert.equal(await page.locator('.contact-panel progress').count(), 1);
  await contextualHeader(page).waitFor({ state: 'hidden' });
  await hasText(page, 'Puoi consultare tutte le sezioni. La compilazione si sblocca man mano che completi i campi richiesti.');
  await absent(page.locator('.contact-final button'));
  await absent(page.locator('.contact-error'));
  await absent(page.locator('.contact-progress-slot, .contact-progress-floating'));
  assert.equal(await page.locator('.contact-section-current [aria-current="step"]').getAttribute('id'), 'contact-section-profile');
  await progress(page, '0 di 3 sezioni completate');
  await sectionTitle(page, 'contact').focus();
  await page.keyboard.press('Enter');
  await panel(page, 'contact').waitFor();
  await field(page, 'email').waitFor();
  assert.equal(await field(page, 'email').isDisabled(), true);
  await absent(panel(page, 'contact').locator('button[type="submit"]'));
  await sectionTitle(page, 'project').press('Space');
  await panel(page, 'project').waitFor();
  await panel(page, 'profile').waitFor();
  await panel(page, 'contact').waitFor();
  const unlock = panel(page, 'contact').getByRole('link', { name: 'Vai alla sezione' });
  assert.equal(await unlock.getAttribute('href'), '#contact-section-profile');
  await unlock.press('Enter');
  await focusIs(sectionTitle(page, 'profile'));
  await belowHeader(sectionTitle(page, 'profile'));
  await flowLayout(page);
  await button(page, returnLabel).press('Enter');
  await selectorLayout(page);
  await absent(confirmation(page));

  await choice(page, 'progetto-musicale').press('Enter');
  await focusIs(page.locator('#contact-path-title'));
  const solo = page.getByRole('radio', { name: 'Artista solista / interprete', exact: true });
  await solo.focus();
  const scroll = await page.evaluate(() => scrollY);
  await solo.press('Space');
  await progress(page, '1 di 3 sezioni completate');
  await focusIs(solo);
  assert.equal(await page.evaluate(() => scrollY), scroll);
  assert.equal(await sectionTitle(page, 'profile').getAttribute('aria-expanded'), 'true');
  assert.equal(await sectionTitle(page, 'project').getAttribute('aria-expanded'), 'true');
  assert.equal(await field(page, 'idea').isEnabled(), true);
  await sectionTitle(page, 'project').press('Enter');
  await field(page, 'stage-name').fill('Nome di prova');
  await progress(page, '1 di 3 sezioni completate');
  assert.equal(await sectionTitle(page, 'project').getAttribute('aria-expanded'), 'false');
  await sectionTitle(page, 'project').press('Enter');
  assert.equal(await field(page, 'idea').isEnabled(), true);
  await sectionTitle(page, 'profile').press('Enter');
  await page.locator('#contact-section-profile-summary').waitFor();
  await sectionTitle(page, 'profile').press('Enter');
  await absent(page.locator('#contact-section-profile-summary'));
  assert.equal(await page.locator('.contact-section-current [aria-current="step"]').getAttribute('id'), 'contact-section-project');
  assert.match(await status(page, 'profile'), /Completata/);
  await choose(page, 'Band o collettivo');
  await progress(page, '0 di 3 sezioni completate');
  await absent(fieldError(page, 'band-name'));
  assert.equal(await field(page, 'idea').isDisabled(), true);
  await field(page, 'band-name').fill('Band di prova');
  await focusIs(field(page, 'band-name'));
  assert.equal(await field(page, 'idea').isEnabled(), true);
  await field(page, 'band-name').fill('');
  await absent(fieldError(page, 'band-name'));
  await expectFieldError(page, 'band-name');
  assert.equal(await field(page, 'idea').isDisabled(), true);
  await field(page, 'band-name').fill('Band ripristinata');
  await absent(fieldError(page, 'band-name'));
  assert.equal(await field(page, 'idea').isEnabled(), true);
  await choose(page, 'Ancora da definire');
  await choose(page, "Ho un'idea da sviluppare");
  await activity(page, 'Mix e mastering');
  const idea = field(page, 'idea');
  await idea.focus();
  const projectScroll = await page.evaluate(() => scrollY);
  await idea.fill('Idea di prova');
  await panel(page, 'contact').waitFor();
  await focusIs(idea);
  assert.equal(await page.evaluate(() => scrollY), projectScroll);
  await contact(page);
  await assertReady(page);
  await sectionTitle(page, 'contact').press('Enter');
  await sectionTitle(page, 'project').press('Enter');
  await field(page, 'band-name').fill('');
  await progress(page, '2 di 3 sezioni completate');
  assert.equal(await field(page, 'idea').isDisabled(), true);
  await field(page, 'band-name').fill('Band di prova');
  await progress(page, '3 di 3 sezioni completate');
  assert.equal(await sectionTitle(page, 'project').getAttribute('aria-expanded'), 'false');
  assert.equal(await sectionTitle(page, 'contact').getAttribute('aria-expanded'), 'false');
  await absent(panel(page, 'summary'));
  await flowLayout(page);
}, 390));

test('project validation, conditional fields, direct completion and no data traffic', () => scenario(async (page) => {
  await open(page, project);
  await heading(page, 'Sviluppa il tuo progetto musicale.');
  await flowLayout(page);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  const initialStorage = await page.context().storageState({ indexedDB: true });
  const initialSessionStorage = await page.evaluate(() => ({ ...sessionStorage }));
  await noPrototypeMessaging(page);

  await absent(page.locator('.contact-error'));
  await expectFieldError(page, 'profile');
  await choose(page, 'Band o collettivo');
  await expectFieldError(page, 'band-name');
  await hasText(page, 'Compila questo campo.');
  await field(page, 'band-name').fill('Band Demo');
  await choose(page, 'Artista solista / interprete');
  await absent(field(page, 'band-name'));
  await field(page, 'stage-name').fill('Nome Demo');
  await showSection(page, 'project');
  await heading(page, 'Raccontaci il progetto');
  await noPrototypeMessaging(page);

  const otherType = page.getByRole('radio', { name: 'Altro', exact: true });
  await otherType.click();
  await field(page, 'other-project-type').waitFor();
  await focusIs(otherType);
  await choose(page, 'Ho già delle demo');
  await field(page, 'idea').fill('   ');
  await expectFieldError(page, 'other-project-type');
  await expectFieldError(page, 'activities');
  await field(page, 'other-project-type').fill('Tipologia Demo');
  await choose(page, 'Ancora da definire');
  await activity(page, 'Mix e mastering');
  await activity(page, 'Ho bisogno di orientamento');
  await field(page, 'idea').fill('   ');
  await field(page, 'materials').fill('ftp://example.test');
  await sectionTitle(page, 'profile').click();
  await progress(page, '1 di 3 sezioni completate');
  await focusIs(sectionTitle(page, 'profile'));
  await belowHeader(sectionTitle(page, 'profile'));
  await sectionTitle(page, 'profile').click();
  assert.equal(await field(page, 'materials').inputValue(), 'ftp://example.test');
  await fieldError(page, 'idea').waitFor();
  await hasText(page, 'Inserisci un link valido, comprensivo di https:// o http://.');
  await field(page, 'idea').fill('Idea Demo');
  await field(page, 'materials').fill('https://example.test/musica');
  await choose(page, 'Sì, ho una data indicativa.');
  await choose(page, 'Sì, ho un budget indicativo.');
  await field(page, 'budget-amount').fill('0');
  await expectFieldError(page, 'desired-date');
  await field(page, 'desired-date').fill('2027-04-04');
  await field(page, 'budget-amount').fill('250.5');
  await choose(page, 'Ho un periodo indicativo, ma sono flessibile.');
  await field(page, 'desired-period').fill('primavera 2027');
  await choose(page, 'Non ancora.');
  await choose(page, 'Ho bisogno di capire i costi.');
  await absent(field(page, 'budget-amount'));
  await absent(field(page, 'desired-date'));
  await absent(field(page, 'desired-period'));
  await sectionTitle(page, 'profile').click();
  assert.equal(await field(page, 'stage-name').inputValue(), 'Nome Demo');
  await sectionTitle(page, 'profile').click();
  assert.equal(await field(page, 'idea').inputValue(), 'Idea Demo');
  await showSection(page, 'contact');
  await heading(page, 'Come possiamo contattarti?');
  await noPrototypeMessaging(page);
  await field(page, 'email').fill('demo');
  await absent(fieldError(page, 'email'));
  await sectionTitle(page, 'project').click();
  await progress(page, '2 di 3 sezioni completate');
  await focusIs(sectionTitle(page, 'project'));
  await sectionTitle(page, 'project').click();
  assert.equal(await field(page, 'email').inputValue(), 'demo');
  await absent(page.locator('.contact-final button'));
  await expectFieldError(page, 'name');
  await hasText(page, 'Inserisci un indirizzo email valido.');
  await contact(page);
  await field(page, 'phone').fill('0000000');
  await field(page, 'phone').press('Enter');
  await absent(sectionTitle(page, 'summary'));
  await assertReady(page);
  await noPrototypeMessaging(page);
  assert.deepEqual(requestSections(page).map(({ title }) => title), ['Profilo', 'Progetto', 'Attività richieste', 'Tempistiche e budget', 'Recapiti']);
  const summaryText = requestTexts(page).join(' ');
  for (const value of ['Ancora da definire', 'Non ancora.', 'Nome Demo', 'Mix e mastering, Ho bisogno di orientamento', 'Ho bisogno di capire i costi.']) {
    assert.ok(summaryText.includes(value), value);
  }
  for (const value of ['Band Demo', 'Tipologia Demo', '04/04/2027', 'primavera 2027', '250', 'Budget indicativo in euro']) {
    assert.ok(!summaryText.includes(value), value);
  }
  assert.equal(await page.locator('.contact-header progress').count(), 1);
  await editSection(page, 'contact');
  await field(page, 'email').fill('demo');
  await sectionTitle(page, 'project').click();
  await sectionTitle(page, 'project').click();
  assert.equal(await field(page, 'email').inputValue(), 'demo');
  await field(page, 'email').fill('referente@example.test');
  await absent(fieldError(page, 'email'));
  await assertReady(page);
  await editSection(page, 'project');
  await heading(page, 'Raccontaci il progetto');
  await field(page, 'idea').fill('');
  await absent(page.locator('.contact-final button'));
  await expectFieldError(page, 'idea');
  await field(page, 'idea').fill('Idea aggiornata');
  await choose(page, 'Sì, ho una data indicativa.');
  await choose(page, 'Sì, ho un budget indicativo.');
  assert.equal(await field(page, 'desired-date').inputValue(), '2027-04-04');
  assert.equal(await field(page, 'budget-amount').inputValue(), '250.5');
  await assertReady(page);
  includesAnswer(page, 'Idea aggiornata');
  includesAnswer(page, '04/04/2027');
  includesAnswer(page, '250,5 €');
  // Validate again if an input changes before the stale completion button is removed from the DOM.
  await page.evaluate(() => {
    const idea = document.querySelector('#contact-field-idea');
    const submit = document.querySelector('.contact-final button');
    idea.value = '';
    idea.dispatchEvent(new InputEvent('input', { bubbles: true }));
    submit.click();
  });
  await focusIs(field(page, 'idea'));
  await fieldError(page, 'idea').waitFor();
  await absent(page.locator('.contact-final button'));
  await field(page, 'idea').fill('Idea aggiornata');
  await assertReady(page);
  await button(page, 'Richiedi un primo incontro').click();
  await completedRequest(page);
  assert.deepEqual(requests, []);
  assert.deepEqual(await page.context().storageState({ indexedDB: true }), initialStorage);
  assert.deepEqual(await page.evaluate(() => ({ ...sessionStorage })), initialSessionStorage);
  assert.ok(!(await page.evaluate(() => JSON.stringify(history.state))).includes('referente@example.test'));
  await button(page, "Invia un'altra richiesta").click();
  await selectorLayout(page);
  await absent(confirmation(page));
  assert.equal(page.url(), new URL('/contact', base).href);
  await choice(page, 'progetto-musicale').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await page.locator('input[name="contact-field-profile"]:checked').count(), 0);
  await choose(page, 'Artista solista / interprete');
  assert.equal(await field(page, 'stage-name').inputValue(), '');
}));

test('orientation on mobile with suggestions and a clean return home after completion', () => scenario(async (page) => {
  await open(page);
  await selectorLayout(page);
  await choice(page, 'orientamento').scrollIntoViewIfNeeded();
  assert.ok(await page.evaluate(() => scrollY > 0));
  await choice(page, 'orientamento').click();
  await heading(page, 'Non devi avere già tutte le risposte.');
  await flowLayout(page);
  await focusIs(page.locator('#contact-path-title'));
  await belowHeader(page.locator('#contact-path-title'));
  await button(page, returnLabel).click();
  await selectorLayout(page);
  await focusIs(choice(page, 'orientamento'));
  await belowHeader(choice(page, 'orientamento'));
  await choice(page, 'orientamento').click();
  await heading(page, 'Raccontaci');
  await noPrototypeMessaging(page);
  await absent(field(page, 'interests'));
  await choose(page, "Ho bisogno di informazioni su un'attività");
  await page.getByLabel(/^Quali informazioni vorresti ricevere\?/).waitFor();
  await activity(page, 'Utilizzare uno studio');
  await heading(page, 'Potrebbe interessarti');
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await activity(page, 'Scrivere e registrare musica');
  await hasText(page, 'Sviluppare un progetto musicale');
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await page.getByRole('checkbox', { name: 'Utilizzare uno studio', exact: true }).uncheck();
  await activity(page, 'Produrre e arrangiare brani');
  await page.locator('.contact-suggestion').getByText('Una produzione musicale', { exact: true }).waitFor();
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await page.getByRole('checkbox', { name: 'Scrivere e registrare musica', exact: true }).uncheck();
  await page.getByRole('checkbox', { name: 'Produrre e arrangiare brani', exact: true }).uncheck();
  await activity(page, 'Pubblicare musica');
  await page.locator('.contact-suggestion').getByText("Un'uscita discografica", { exact: true }).waitFor();
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await field(page, 'idea').fill('Orientamento Demo');
  await button(page, 'Continua con la tua richiesta').click();
  await focusIs(sectionTitle(page, 'request'));
  await absent(page.getByRole('heading', { name: 'Potrebbe interessarti' }));
  await choose(page, 'Vorrei conoscere meglio il collettivo');
  await page.getByLabel(/^Che cosa vorresti conoscere della nostra realtà\?/).waitFor();
  await absent(field(page, 'interests'));
  await absent(page.getByRole('heading', { name: 'Potrebbe interessarti' }));
  await choose(page, "Ho un'altra richiesta");
  await page.getByLabel(/^Come possiamo aiutarti\?/).waitFor();
  await showSection(page, 'profile');
  await heading(page, 'Conosciamoci');
  await noPrototypeMessaging(page);
  assert.equal(await page.locator('input[name="contact-field-profile"]:checked').count(), 0);
  await absent(field(page, 'budget'));
  await absent(field(page, 'deadline'));
  await contact(page);
  await assertReady(page);
  await noPrototypeMessaging(page);
  assert.deepEqual(requestSections(page).map(({ title }) => title), [
    'Motivo del contatto', 'La tua idea', 'Profilo e recapiti'
  ]);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await button(page, 'Invia il tuo messaggio').click();
  await completedRequest(page);
  await page.getByRole('link', { name: 'Torna alla home', exact: true }).click();
  await page.waitForURL(new URL('/', base).href);
  await page.locator('.dr-footer a[href="/contact"]').click();
  await selectorLayout(page);
  await choice(page, 'orientamento').click();
  await heading(page, 'Raccontaci');
  assert.equal(await field(page, 'idea').inputValue(), '');
  await open(page, project);
  await choose(page, 'Artista solista / interprete');
  await showSection(page, 'project');
  await heading(page, 'Raccontaci il progetto');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}, 390));

test('orientation transfer requires confirmation and only brings along compatible answers', () => scenario(async (page) => {
  await open(page, orientation);
  await choose(page, 'Vorrei realizzare qualcosa in ambito musicale');
  await activity(page, 'Scrivere e registrare musica');
  await activity(page, 'Realizzare un vinile');
  await field(page, 'idea').fill('Idea Trasferita');
  await field(page, 'materials').fill('https://example.test/demo');
  await showSection(page, 'profile');
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Band da escludere');
  await choose(page, 'Producer o sound engineer');
  await field(page, 'professional-name').fill('Producer Demo');
  await contact(page, 'Nome Trasferito');
  await field(page, 'phone').fill('00012345');
  await field(page, 'additional-info').fill('Informazioni demo');
  await choose(page, 'Non ho preferenze.');
  await showSection(page, 'request');

  await button(page, returnLabel).click();
  await heading(page, returnPrompt);
  await absent(page.locator('.contact-selector'));
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, returnLabel));
  assert.equal(await field(page, 'idea').inputValue(), 'Idea Trasferita');
  await button(page, 'Esplora questo percorso').click();
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, 'Esplora questo percorso'));
  await button(page, 'Esplora questo percorso').click();
  await confirmation(page).getByRole('button', { name: 'Esplora questo percorso' }).click();
  await heading(page, 'Sviluppa il tuo progetto musicale.');
  assert.equal(await page.getByRole('radio', { name: 'Producer o sound engineer' }).isChecked(), true);
  assert.equal(await field(page, 'professional-name').inputValue(), 'Producer Demo');
  await absent(field(page, 'band-name'));
  await choose(page, 'Band o collettivo');
  assert.equal(await field(page, 'band-name').inputValue(), '');
  await choose(page, 'Producer o sound engineer');
  await showSection(page, 'project');
  assert.equal(await field(page, 'idea').inputValue(), 'Idea Trasferita');
  assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/demo');
  assert.equal(await panel(page, 'project').locator('input:checked').count(), 0);
  await choose(page, 'EP');
  await choose(page, 'Ho già delle demo');
  await activity(page, 'Mix e mastering');
  await showSection(page, 'contact');
  assert.equal(await field(page, 'name').inputValue(), 'Nome Trasferito');
  assert.equal(await field(page, 'email').inputValue(), 'referente@example.test');
  assert.equal(await field(page, 'phone').inputValue(), '00012345');
  assert.equal(await field(page, 'additional-info').inputValue(), 'Informazioni demo');
  assert.equal(page.url(), new URL(project, base).href);
}));

test('return protects shared-only edits and keeps compatible answers without marking prefills as edits', () => scenario(async (page) => {
  await open(page, project);
  await choose(page, 'Artista solista / interprete');
  await field(page, 'stage-name').fill('Nome condiviso');
  await showSection(page, 'project');
  await heading(page, 'Raccontaci il progetto');
  await button(page, returnLabel).click();
  await heading(page, returnPrompt);
  await hasText(page, 'Le informazioni specifiche di questo percorso potrebbero andare perse.');
  await focusIs(page.locator('#contact-confirm'));
  await page.keyboard.press('Tab');
  await focusIs(button(page, 'Continua la compilazione'));
  await page.keyboard.press('Enter');
  await progress(page, '1 di 3 sezioni completate');
  await focusIs(button(page, returnLabel));
  assert.equal(page.url(), new URL(project, base).href);
  await choose(page, 'Singolo');
  await field(page, 'idea').fill('Idea da scartare');
  await button(page, returnLabel).click();
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await focusIs(choice(page, 'progetto-musicale'));
  assert.equal(page.url(), new URL('/contact', base).href);
  await choice(page, 'progetto-musicale').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await field(page, 'stage-name').inputValue(), 'Nome condiviso');
  await button(page, returnLabel).click();
  await selectorLayout(page);
  await choice(page, 'progetto-musicale').click();
  await showSection(page, 'project');
  await heading(page, 'Raccontaci il progetto');
  assert.equal(await field(page, 'idea').inputValue(), '');
  assert.equal(await page.getByRole('radio', { name: 'Singolo', exact: true }).isChecked(), false);
  await activity(page, 'Mix e mastering');
  await button(page, returnLabel).click();
  await heading(page, returnPrompt);
  await button(page, 'Continua la compilazione').click();
  assert.equal(await page.getByRole('checkbox', { name: 'Mix e mastering', exact: true }).isChecked(), true);
}));

test('browser history and intercepted internal links preserve an active draft until confirmed', () => scenario(async (page) => {
  const home = new URL('/', base).href;
  const contactUrl = new URL('/contact', base).href;
  const orientationUrl = new URL(orientation, base).href;
  await open(page, '/');
  await page.locator('.dr-menu a[href="/contact"]').click();
  await selectorLayout(page);
  await choice(page, 'orientamento').click();
  await heading(page, 'Raccontaci');
  // A radio answer by itself is sufficient to activate the guard.
  await choose(page, "Ho un'altra richiesta");
  await travel(page, 'back');
  await heading(page, returnPrompt);
  await page.waitForURL(orientationUrl);
  await button(page, 'Continua la compilazione').click();
  assert.equal(await page.getByRole('radio', { name: "Ho un'altra richiesta" }).isChecked(), true);

  const services = page.locator('.dr-menu a[href="/services"]');
  await services.click();
  await heading(page, exitPrompt);
  await button(page, continueDraft).click();
  await focusIs(services);
  assert.equal(await page.getByRole('radio', { name: "Ho un'altra richiesta" }).isChecked(), true);

  await travel(page, 'back');
  await heading(page, returnPrompt);
  await page.waitForURL(orientationUrl);
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await page.waitForURL(contactUrl);
  await focusIs(choice(page, 'orientamento'));
  await travel(page, 'forward');
  await heading(page, 'Raccontaci');
  await page.waitForURL(orientationUrl);
  assert.equal(await page.getByRole('radio', { name: "Ho un'altra richiesta" }).isChecked(), false);

  await button(page, returnLabel).click();
  await selectorLayout(page);
  await page.waitForURL(contactUrl);
  await travel(page, 'back');
  await page.waitForURL(contactUrl);
  await travel(page, 'back');
  await page.waitForURL(home);
  await travel(page, 'forward');
  await selectorLayout(page);
  await travel(page, 'forward');
  await selectorLayout(page);
  await page.waitForURL(contactUrl);

  await choice(page, 'orientamento').click();
  await heading(page, 'Raccontaci');
  await choose(page, "Ho un'altra richiesta");
  await services.click();
  await heading(page, exitPrompt);
  await button(page, abandonDraft).click();
  await heading(page, 'Produzioni');
}));

test('phase 04 contextual entry points and the retained collaboration alias', () => scenario(async (page) => {
  await open(page, '/');
  await page.getByRole('link', { name: 'Raccontaci il tuo progetto', exact: true }).click();
  await heading(page, 'Sviluppa il tuo progetto musicale.');
  await page.waitForURL(new URL(project, base).href);

  for (const [id, title] of [
    ['progetto-musicale', 'Sviluppa il tuo progetto musicale.'],
    ['uscita', 'Porta la tua musica fuori dallo studio.'],
    ['evento', 'Creiamo occasioni per incontrarci.']
  ]) {
    await contactFromProductions(page, id);
    await page.waitForURL(new URL('/contact?richiesta=' + id, base).href);
    await heading(page, title);
    await focusIs(page.locator('#contact-path-title'));
  }
  for (const [url, access, title, id] of [
    ['/events', 'Parliamone', 'Creiamo occasioni per incontrarci.', 'evento'],
    ['/about', 'Presentati', 'Le idee crescono quando si incontrano.', 'collaborazione']
  ]) {
    await open(page, url);
    await page.getByRole('link', { name: access, exact: true }).click();
    await heading(page, title);
    await focusIs(page.locator('#contact-path-title'));
    assert.equal(new URL(page.url()).search, '?richiesta=' + id);
    await flowLayout(page);
    await noPrototypeMessaging(page);
  }
  await open(page, '/contact?richiesta=altro');
  await heading(page, 'Le idee crescono quando si incontrano.');
  await open(page, '/contact?richiesta=constructor');
  await selectorLayout(page);
}));

const group = (page, name) => page.getByRole('group', { name });
const inGroup = (page, name, label) => group(page, name).getByRole('radio', { name: label, exact: true });
const requestSnapshots = new WeakMap();
async function assertReady(page) {
  await page.locator('.contact-final button').waitFor();
  assert.equal(await page.locator('.contact-final button').count(), 1);
  await hasText(page, "Puoi ancora modificare le tue risposte prima dell'invio.");
  await absent(page.locator('.contact-summary, #contact-section-summary'));
  requestSnapshots.set(page, await collectRequest(page));
}
const requestSections = (page) => requestSnapshots.get(page).sections;
const requestEntries = (page) => requestSections(page).flatMap(({ entries }) => entries);
const requestTexts = (page) => requestEntries(page).flatMap(({ label, display }) => [label, display])
  .map((text) => text.replace(/\s+/g, ' ').trim());
const includesAnswer = (page, value) => assert.ok(requestTexts(page).includes(value), value);
const excludesAnswer = (page, value) => assert.ok(!requestTexts(page).includes(value), value);

test('prepared requests keep labels and structured selections and exclude inactive cached values', () => {
  const path = getPath('progetto-musicale');
  const request = prepareRequest(path, {
    profile: 'solo', 'project-type': 'single', 'other-project-type': 'Inactive example',
    activities: ['mix', 'guidance'], idea: 'Test request'
  });
  assert.equal(request.path, path.id);
  assert.deepEqual(request.values.activities, ['mix', 'guidance']);
  assert.equal(Object.hasOwn(request.values, 'other-project-type'), false);
  const entry = request.sections.flatMap(({ entries }) => entries).find(({ id }) => id === 'activities');
  assert.equal(entry.label, 'Su quali aspetti vorresti lavorare?');
  assert.deepEqual(entry.value, ['mix', 'guidance']);
});

const firstChecked = (page, id) => page.locator('input[name="contact-field-' + id + '"]:checked');

const releasePath = '/contact?richiesta=uscita';
const eventPath = '/contact?richiesta=evento';
const collaborationPath = '/contact?richiesta=collaborazione';
const releaseAction = 'Richiedi una proposta per la tua uscita';
const eventAction = 'Richiedi una proposta per il tuo evento';
const collaborationAction = 'Invia la tua presentazione';
async function editSection(page, id) {
  const title = sectionTitle(page, id);
  if (await title.getAttribute('aria-expanded') === 'false') await title.press('Enter');
  else await title.focus();
  await panel(page, id).waitFor();
}

async function releaseProfile(page, history = 'No, sarà la mia prima pubblicazione') {
  await choose(page, 'Privato / Altro');
  await choose(page, history);
  await showSection(page, 'release');
}

async function eventProfile(page, type) {
  await choose(page, 'Privato / Altro');
  await choose(page, 'Ideatore del progetto');
  await showSection(page, 'project');
  await choose(page, type);
  await choose(page, "Ho un'idea da sviluppare");
  await field(page, 'idea').fill('Descrizione sintetica dell’iniziativa');
}

async function collaborationProfile(page) {
  await choose(page, 'Privato / Altro');
  await activity(page, 'Musicista');
  await field(page, 'presentation').fill('Presentazione sintetica di prova');
  await showSection(page, 'collaboration');
}

test('F06 first release, digital distribution only, cover rights and an announced date on mobile', () => scenario(async (page) => {
  await open(page, releasePath);
  await flowLayout(page);
  const noTraffic = await observeDraft(page, ['DR_RELEASE_314', 'profili-fase-quattro.invalid']);
  await releaseProfile(page);
  await choose(page, 'Una nuova uscita');
  await choose(page, 'Cover');
  await hasText(page, 'Prima della pubblicazione sarà necessario verificare i diritti e le autorizzazioni pertinenti.');
  await inGroup(page, /^I diritti e le autorizzazioni/, 'Parzialmente').click();
  await showSection(page, 'support');
  await expectFieldError(page, 'release-support');
  await activity(page, 'Distribuzione digitale');
  await absent(field(page, 'communication-strategy'));
  await absent(field(page, 'visual-materials'));
  await absent(field(page, 'planning-needs'));
  await absent(panel(page, 'support').locator('#contact-field-artist-profiles'));
  await showSection(page, 'contact');
  await choose(page, 'Ho già stabilito una data');
  await expectFieldError(page, 'release-date');
  await field(page, 'release-date').fill('2027-04-15');
  await inGroup(page, /^La data è già stata annunciata/, 'Sì').click();
  await contact(page, 'DR_RELEASE_314');
  await assertReady(page);
  assert.deepEqual(requestEntries(page).filter(({ highlighted }) => highlighted).map(({ display }) => display), ['15/04/2027', 'Sì']);
  await editSection(page, 'profile');
  await field(page, 'artist-profiles').fill('https://profili-fase-quattro.invalid');
  await assertReady(page);
  includesAnswer(page, 'https://profili-fase-quattro.invalid');
  await button(page, releaseAction).click();
  await completedRequest(page);
  await noTraffic();
}, 390));

test('F06 catalog transfer, reissue and release plan keep one set of distributor answers', () => scenario(async (page) => {
  await open(page, releasePath);
  await choose(page, 'Etichetta discografica');
  await field(page, 'label-name').fill('Etichetta di prova');
  await choose(page, 'Sì, gestisco le pubblicazioni di altri artisti');
  await expectFieldError(page, 'represented-artist');
  await field(page, 'represented-artist').fill('Artista di prova');
  await showSection(page, 'release');
  await choose(page, 'Un catalogo esistente');
  await field(page, 'catalog-count').fill('8');
  await inGroup(page, /^Hai attualmente un distributore/, 'Sì').click();
  await field(page, 'distributor-name').fill('Distributore sintetico');
  await absent(field(page, 'master-status'));
  await absent(field(page, 'artwork-status'));
  await showSection(page, 'support');
  await activity(page, 'Distribuzione digitale');
  await choose(page, 'Cambio di distributore');
  await inGroup(page, /^Hai codici identificativi/, 'Da verificare').click();
  await inGroup(page, /^Hai accordi distributivi/, 'Sì').click();
  await absent(panel(page, 'support').locator('#contact-field-existing-distributor'));
  await showSection(page, 'contact');
  await hasText(page, 'Quando vorresti avviare il trasferimento o la gestione del catalogo?');
  await choose(page, 'Ho un periodo indicativo');
  await field(page, 'catalog-period').fill('Autunno 2027');
  await absent(field(page, 'announced-date'));
  await contact(page);
  await assertReady(page);
  assert.equal(requestTexts(page).filter((value) => value === 'Distributore sintetico').length, 1);
  await editSection(page, 'release');
  await choose(page, 'Una nuova edizione');
  await field(page, 'original-release').fill('https://edizione-originale.invalid');
  await field(page, 'edition-changes').fill('Nuovo ordine delle tracce');
  await choose(page, 'Remix');
  await hasText(page, 'Prima della pubblicazione sarà necessario verificare i diritti e le autorizzazioni pertinenti.');
  await showSection(page, 'support');
  assert.equal(await field(page, 'distributor-name').inputValue(), 'Distributore sintetico');
  await assertReady(page);
  includesAnswer(page, 'Nuovo ordine delle tracce');
  excludesAnswer(page, 'Autunno 2027');
  excludesAnswer(page, 'Numero indicativo di pubblicazioni');
  await editSection(page, 'release');
  await choose(page, 'Un piano di pubblicazioni');
  await field(page, 'plan-count').fill('3');
  await field(page, 'plan-period').fill('Sei mesi');
  await activity(page, 'Master audio definitivi');
  await activity(page, 'Materiali ancora da preparare');
  await assertReady(page);
  includesAnswer(page, 'Master audio definitivi, Materiali ancora da preparare');
  await editSection(page, 'support');
  await activity(page, "Coordinamento complessivo dell'uscita");
  await activity(page, 'Identità visiva');
  await activity(page, 'Contenuti promozionali');
  await activity(page, 'Presentazione e comunicazione');
  await activity(page, 'Produzione e distribuzione fisica');
  await activity(page, 'Preparazione dei materiali e dei metadati');
  await activity(page, 'Presentazione dal vivo');
  assert.equal(await page.getByRole('checkbox', { name: "Pianificazione dell'uscita", exact: true }).isChecked(), false);
  await activity(page, 'Calendario delle pubblicazioni');
  await activity(page, 'Reel');
  await activity(page, 'Press kit');
  await choose(page, 'CD');
  await assertReady(page);
  includesAnswer(page, 'CD');
  await editSection(page, 'support');
  await activity(page, 'Vorrei capire insieme di cosa ho bisogno');
  await absent(field(page, 'distribution-goal'));
  await absent(field(page, 'physical-format'));
  await absent(field(page, 'communication-strategy'));
  await assertReady(page);
  excludesAnswer(page, 'Distributore sintetico');
  excludesAnswer(page, 'CD');
  await button(page, releaseAction).click();
  await completedRequest(page);
}));

test('F07 festival, technical production, conditional logistics and separate budget amounts', () => scenario(async (page) => {
  await open(page, eventPath);
  await flowLayout(page);
  const noTraffic = await observeDraft(page, ['DR_EVENT_314', 'location-fase-quattro.invalid']);
  await eventProfile(page, 'Festival o rassegna');
  await showSection(page, 'production');
  await field(page, 'event-calendar').fill('Tre fine settimana');
  await choose(page, 'Sono previsti più appuntamenti');
  assert.equal(await field(page, 'event-calendar').count(), 1);
  await choose(page, 'Più giornate');
  await field(page, 'event-days').fill('3');
  await choose(page, 'Sì, lo spazio è già confermato');
  await choose(page, 'Ingresso a pagamento');
  await field(page, 'ticket-price').fill('15');
  await activity(page, 'Produzione tecnica');
  await activity(page, 'Direzione artistica e programmazione');
  await expectFieldError(page, 'event-space-name');
  await sectionTitle(page, 'project').click();
  await focusIs(sectionTitle(page, 'project'));
  await belowHeader(sectionTitle(page, 'project'));
  await sectionTitle(page, 'project').click();
  await hasText(page, 'Compila questo campo.');
  const noResources = page.getByRole('checkbox', { name: 'Nessuna', exact: true });
  await field(page, 'event-space-name').fill('Spazio di prova');
  await field(page, 'event-space-address').fill('Roma');
  await field(page, 'event-space-link').fill('https://location-fase-quattro.invalid');
  await group(page, /^Quali risorse sono già disponibili/).getByRole('checkbox', { name: 'Luci', exact: true }).check();
  await noResources.check();
  await focusIs(noResources);
  assert.equal(await group(page, /^Quali risorse sono già disponibili/).getByRole('checkbox', { name: 'Luci', exact: true }).isChecked(), false);
  await group(page, /^Di quali risorse hai bisogno/).getByRole('checkbox', { name: 'Impianto audio', exact: true }).check();
  await inGroup(page, /^Hai già individuato gli artisti/, 'Parzialmente').click();
  await field(page, 'participating-artists').fill('Formazione di prova');
  // An ordinary browser scroll must reveal options without an id below the header.
  await noResources.evaluate((control) => control.scrollIntoView({ block: 'start' }));
  await belowHeader(noResources);
  await showSection(page, 'contact');
  await choose(page, "Ho un budget complessivo per l'iniziativa");
  await contact(page, 'DR_EVENT_314');
  await expectFieldError(page, 'event-budget-total');
  await field(page, 'event-budget-total').fill('2900');
  await assertReady(page);
  includesAnswer(page, 'Budget complessivo indicativo');
  await editSection(page, 'contact');
  await choose(page, 'Ho un budget per le attività da affidare a DR');
  await field(page, 'event-budget-dr').fill('650');
  await assertReady(page);
  excludesAnswer(page, 'Budget complessivo indicativo');
  includesAnswer(page, 'Budget indicativo per le attività di DR');
  await editSection(page, 'production');
  await choose(page, 'Ingresso gratuito');
  await choose(page, 'Ho bisogno di supporto per individuare una location');
  await assertReady(page);
  excludesAnswer(page, 'Prezzo indicativo del biglietto');
  excludesAnswer(page, 'Spazio di prova');
  includesAnswer(page, 'Ingresso gratuito');
  await button(page, eventAction).click();
  await completedRequest(page);
  await noTraffic();
}, 390));

test('F07 workshop, continuous cultural project and audiovisual-only support', () => scenario(async (page) => {
  await open(page, eventPath);
  await eventProfile(page, 'Workshop o masterclass');
  await field(page, 'event-attendance').fill('20');
  await showSection(page, 'production');
  await field(page, 'workshop-topic').fill('Ascolto e arrangiamento');
  await activity(page, 'Principianti');
  await choose(page, 'Laboratorio pratico');
  await absent(field(page, 'workshop-attendance'));
  await choose(page, 'Ho individuato una possibile location');
  assert.equal(await field(page, 'event-space-name').getAttribute('required'), null);
  await activity(page, 'Fotografia e produzione audiovisiva');
  await activity(page, 'Riprese integrali');
  await absent(field(page, 'needed-resources'));
  await choose(page, 'Sì, ho una data precisa');
  await expectFieldError(page, 'event-date');
  await field(page, 'event-date').fill('2027-05-10');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Riprese integrali');
  await editSection(page, 'project');
  await choose(page, 'Progetto culturale');
  await showSection(page, 'production');
  await absent(page.getByText('Ascolto e arrangiamento', { exact: true }));
  await choose(page, 'Ho un periodo indicativo');
  await choose(page, 'Un progetto continuativo');
  await choose(page, 'Partecipazione su registrazione');
  await activity(page, 'Sviluppo di partnership');
  await field(page, 'culture-purpose').fill('Formazione sul territorio');
  await inGroup(page, /^Esistono già enti o partner/, 'In definizione').click();
  await inGroup(page, /^Il progetto è collegato a un bando/, 'Sì').click();
  await field(page, 'culture-deadlines').fill('Scadenza del bando a fine mese');
  await expectFieldError(page, 'event-period');
  await field(page, 'event-period').fill('Secondo semestre');
  await assertReady(page);
  excludesAnswer(page, '10/05/2027');
  includesAnswer(page, 'Scadenza del bando a fine mese');
  await editSection(page, 'project');
  await choose(page, 'Altro / da definire');
  await page.getByLabel(/^Descrivi l'iniziativa che hai in mente/).waitFor();
  await assertReady(page);
  excludesAnswer(page, 'Scadenza del bando a fine mese');
  await button(page, eventAction).click();
  await completedRequest(page);
}));

test('F09 accordion selections, individual URL validation, editing and protected history on mobile', () => scenario(async (page) => {
  await open(page);
  await choice(page, 'collaborazione').focus();
  await page.keyboard.press('Enter');
  await heading(page, 'Le idee crescono quando si incontrano.');
  await focusIs(page.locator('#contact-path-title'));
  await flowLayout(page);
  const noTraffic = await observeDraft(page, ['DR_COLLAB_314', 'portfolio-fase-quattro.invalid']);
  await choose(page, 'Privato / Altro');
  await expectFieldError(page, 'skills');
  await belowHeader(field(page, 'skills'));
  const music = page.locator('details').filter({ hasText: 'Musica e ricerca artistica' });
  const audio = page.locator('details').filter({ hasText: 'Audio e produzione tecnica' });
  assert.equal(await music.evaluate((details) => details.open), true);
  assert.equal(await audio.evaluate((details) => details.open), false);
  await activity(page, 'Musicista');
  await audio.locator('summary').focus();
  await page.keyboard.press('Space');
  const technician = audio.getByRole('checkbox', { name: 'Tecnico audio', exact: true });
  await technician.focus();
  await page.keyboard.press('Space');
  await focusIs(technician);
  assert.equal(await technician.isChecked(), true);
  assert.equal(await technician.evaluate((control) => control.closest('details').open), true);
  assert.equal(await music.evaluate((details) => details.open), true);
  await audio.locator('summary').click();
  assert.match(await audio.locator('summary').textContent(), /\(1\)/);
  await button(page, 'Rimuovi Tecnico audio').click();
  assert.match(await audio.locator('summary').textContent(), /\(0\)/);
  await activity(page, 'Altro ambito');
  await expectFieldError(page, 'other-skill');
  await field(page, 'other-skill').fill('Competenze sintetiche');
  await field(page, 'presentation').fill('DR_COLLAB_314');
  await travel(page, 'back');
  await heading(page, returnPrompt);
  await button(page, 'Continua la compilazione').click();
  assert.equal(await field(page, 'other-skill').inputValue(), 'Competenze sintetiche');
  assert.equal(await audio.evaluate((details) => details.open), false);
  await showSection(page, 'collaboration');
  await choose(page, 'Collaborazione artistica');
  await field(page, 'collaboration-description-artistic').fill('Scambio di idee tra musicisti');
  await inGroup(page, /^Hai già un progetto da proporre/, 'Sì').click();
  await absent(page.getByLabel('Descrivi il progetto', { exact: true }));
  await field(page, 'artistic-work').fill('https://lavori-precedenti.invalid');
  await showSection(page, 'contact');
  await absent(field(page, 'portfolio-work'));
  const add = button(page, 'Aggiungi un altro riferimento');
  await add.click();
  const first = field(page, 'portfolio-references-0');
  const second = field(page, 'portfolio-references-1');
  await focusIs(first);
  await first.fill('ftp://link-non-ammesso.invalid');
  await add.click();
  await second.fill('portfolio-fase-quattro.invalid/senza-protocollo');
  await contact(page);
  await absent(page.locator('.contact-final button'));
  assert.equal(await first.getAttribute('aria-invalid'), 'true');
  assert.equal(await second.getAttribute('aria-invalid'), 'true');
  await button(page, 'Rimuovi riferimento 1').click();
  await focusIs(first);
  assert.equal(await first.getAttribute('aria-invalid'), 'true');
  await first.fill('https://portfolio-fase-quattro.invalid/uno');
  await add.click();
  await second.fill('http://portfolio-fase-quattro.invalid/due');
  await add.click();
  await assertReady(page);
  const references = requestEntries(page).find(({ display }) => display.includes('https://portfolio-fase-quattro.invalid/uno'));
  assert.deepEqual(references.value, ['https://portfolio-fase-quattro.invalid/uno', 'http://portfolio-fase-quattro.invalid/due']);
  assert.equal(requestTexts(page).filter((value) => value === 'https://lavori-precedenti.invalid').length, 1);
  await editSection(page, 'profile');
  await button(page, 'Rimuovi Altro ambito').click();
  await absent(field(page, 'other-skill'));
  await assertReady(page);
  excludesAnswer(page, 'Competenze sintetiche');
  await editSection(page, 'collaboration');
  await choose(page, 'Conoscere il collettivo');
  await absent(field(page, 'artistic-work'));
  await expectFieldError(page, 'collaboration-description-collective');
  await field(page, 'collaboration-description-collective').fill('Vorrei conoscere le attività del collettivo');
  await showSection(page, 'contact');
  await field(page, 'portfolio-work').waitFor();
  await assertReady(page);
  excludesAnswer(page, 'https://lavori-precedenti.invalid');
  await button(page, collaborationAction).click();
  await completedRequest(page);
  await button(page, "Invia un'altra richiesta").click();
  await selectorLayout(page);
  await choice(page, 'collaborazione').click();
  assert.equal(await field(page, 'presentation').inputValue(), '');
  await noTraffic();
}, 390));

test('F09 professional, partnership, cultural and editorial branches are independent and portfolio is optional', () => scenario(async (page) => {
  await open(page, collaborationPath);
  await collaborationProfile(page);
  await choose(page, 'Collaborazione professionale');
  await field(page, 'collaboration-description-professional').fill('Produzione tecnica di prova');
  await choose(page, 'Freelance');
  await choose(page, 'Da remoto');
  await inGroup(page, /^Disponi di spazi o strumentazione propria/, 'Sì').click();
  await field(page, 'work-resources').fill('Strumentazione di prova');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Strumentazione di prova');
  await editSection(page, 'collaboration');
  await choose(page, 'Partnership tra realtà');
  await field(page, 'collaboration-description-partnership').fill('Condivisione di uno spazio');
  await choose(page, 'Venue');
  await inGroup(page, /^Hai già una proposta concreta/, 'In fase di sviluppo').click();
  await activity(page, 'Condivisione di spazi');
  await assertReady(page);
  excludesAnswer(page, 'Strumentazione di prova');
  await editSection(page, 'collaboration');
  await choose(page, 'Collaborazione culturale e formativa');
  await field(page, 'collaboration-description-culture').fill('Incontri di formazione');
  await activity(page, 'Laboratori');
  await inGroup(page, /^Hai già un'iniziativa in mente/, 'No').click();
  await assertReady(page);
  includesAnswer(page, 'Laboratori');
  await editSection(page, 'collaboration');
  await choose(page, 'Collaborazione editoriale');
  await field(page, 'collaboration-description-editorial').fill('Interviste sulla produzione');
  await activity(page, 'Interviste');
  await activity(page, 'Gear');
  await inGroup(page, /^Hai già un contributo da proporre/, 'Ho alcune idee').click();
  await assertReady(page);
  includesAnswer(page, 'Interviste');
  assert.ok(requestSections(page).every(({ title }) => !/budget|portfolio/i.test(title)));
  await button(page, collaborationAction).click();
  await completedRequest(page);
}));

test('F10 suggests releases and events individually and transfers only compatible answers after confirmation', () => scenario(async (page) => {
  for (const [interest, destination, title, mode, link] of [
    ['Pubblicare musica', releasePath, 'Porta la tua musica fuori dallo studio.', 'Ho bisogno di orientamento', false],
    ['Organizzare eventi', eventPath, 'Creiamo occasioni per incontrarci.', 'Altro / da definire', true]
  ]) {
    await open(page, orientation);
    await choose(page, 'Vorrei realizzare qualcosa in ambito musicale');
    await activity(page, interest);
    await field(page, 'idea').fill('Dettagli da trasferire');
    await field(page, 'materials').fill('https://materiali-compatibili.invalid');
    await showSection(page, 'profile');
    await choose(page, 'Privato / Altro');
    await contact(page, 'Referente trasferito');
    await showSection(page, 'request');
    await button(page, 'Esplora questo percorso').click();
    await button(page, 'Continua la compilazione').click();
    await focusIs(button(page, 'Esplora questo percorso'));
    await button(page, 'Esplora questo percorso').click();
    await confirmation(page).getByRole('button', { name: 'Esplora questo percorso' }).click();
    await heading(page, title);
    assert.equal(page.url(), new URL(destination, base).href);
    assert.equal(await page.getByRole('radio', { name: 'Privato / Altro', exact: true }).isChecked(), true);
    if (link) {
      await choose(page, 'Ideatore del progetto');
    } else {
      await choose(page, 'No, sarà la mia prima pubblicazione');
      assert.equal(await field(page, 'artist-profiles').inputValue(), '');
    }
    await showSection(page, link ? 'project' : 'release');
    assert.equal(await page.locator('.contact-section-body:visible input:checked').count(), 0);
    await choose(page, mode);
    assert.equal(await field(page, 'idea').inputValue(), 'Dettagli da trasferire');
    if (link) {
      assert.equal(await field(page, 'materials').inputValue(), 'https://materiali-compatibili.invalid');
      await choose(page, "Ho un'idea da sviluppare");
    }
    await showSection(page, link ? 'production' : 'support');
    await activity(page, link ? 'Vorrei definire il progetto insieme a voi' : 'Vorrei capire insieme di cosa ho bisogno');
    await showSection(page, 'contact');
    assert.equal(await field(page, 'name').inputValue(), 'Referente trasferito');
    await assertReady(page);
    await button(page, link ? eventAction : releaseAction).click();
    await completedRequest(page);
  }
}));

test('residence minimum, keyboard focus, protected exit and clean reset on mobile', () => scenario(async (page) => {
  await contactFromProductions(page, 'residenza');
  await heading(page, 'Dai tempo e spazio alla tua musica.');
  await flowLayout(page);
  await focusIs(page.locator('#contact-path-title'));
  await belowHeader(page.locator('#contact-path-title'));
  await absent(page.getByRole('heading', { name: 'Contatti', exact: true }));
  await expectFieldError(page, 'profile');
  await choose(page, 'Privato / Altro');
  await choose(page, 'Per me');
  await activity(page, 'Da definire');
  await panel(page, 'project').waitFor();
  await panel(page, 'profile').waitFor();
  await button(page, returnLabel).press('Enter');
  await heading(page, returnPrompt);
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, returnLabel));
  assert.equal(await page.getByRole('checkbox', { name: 'Da definire', exact: true }).isChecked(), true);
  await showSection(page, 'project');
  await activity(page, 'Scrivere nuova musica');
  await choose(page, 'Da definire');
  await field(page, 'idea').fill('Brief Residenza Demo');
  await showSection(page, 'residency');
  await choose(page, 'Da definire insieme');
  await choose(page, 'Non ho ancora deciso');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Brief Residenza Demo');
  await flowLayout(page);
  await button(page, 'Richiedi la tua residenza').click();
  await completedRequest(page);
  await button(page, "Invia un'altra richiesta").click();
  await choice(page, 'residenza').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await firstChecked(page, 'profile').count(), 0);
}, 390));

test('residence logistics, conditional validation, editing and leaving the draft', () => scenario(async (page) => {
  await open(page, '/contact?richiesta=residenza');
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Gruppo Demo');
  await choose(page, 'Per la mia band o il mio collettivo');
  await field(page, 'participants').fill('2.5');
  await fieldError(page, 'participants').waitFor();
  await hasText(page, 'Inserisci un numero intero maggiore di zero.');
  await field(page, 'participants').fill('4');
  await field(page, 'origin').fill('Formello');
  await showSection(page, 'project');
  await activity(page, 'Sviluppare arrangiamenti');
  await activity(page, 'Altro');
  await choose(page, 'Demo');
  await field(page, 'idea').fill('Sviluppo Demo');
  await field(page, 'materials').fill('https://example.test/residenza');
  await expectFieldError(page, 'other-goal');
  await field(page, 'other-goal').fill('Obiettivo Demo');
  await showSection(page, 'residency');
  await choose(page, 'Ho in mente una durata specifica');
  await field(page, 'working-days').fill('9');
  await choose(page, 'Ho già individuato delle date');
  await field(page, 'date-start').fill('2027-03-10');
  await field(page, 'date-end').fill('2027-03-09');
  await fieldError(page, 'date-end').waitFor();
  await hasText(page, 'La data di fine non può precedere quella di inizio.');
  await sectionTitle(page, 'project').click();
  await sectionTitle(page, 'project').click();
  assert.equal(await field(page, 'date-end').inputValue(), '2027-03-09');
  await field(page, 'date-end').fill('2027-03-19');
  await choose(page, 'Porterò la mia strumentazione');
  await absent(field(page, 'residency-gear-details'));
  await choose(page, 'Vorrei utilizzare la strumentazione degli studi');
  await field(page, 'residency-gear-details').fill('Amplificatore Demo');
  await choose(page, 'Entrambe le possibilità');
  assert.equal(await field(page, 'residency-gear-details').inputValue(), 'Amplificatore Demo');
  await choose(page, 'Sì, vorrei informazioni sulle possibilità di alloggio');
  await field(page, 'lodging-count').fill('3');
  await field(page, 'lodging-needs').fill('Logistica Inattiva');
  await choose(page, 'Sì, ho un budget indicativo.');
  await field(page, 'budget-amount').fill('450');
  await showSection(page, 'contact');
  await choose(page, 'Effettuare un sopralluogo a Muziki Factory');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Logistica Inattiva');
  await editSection(page, 'residency');
  await choose(page, 'No, siamo già organizzati');
  await assertReady(page);
  excludesAnswer(page, 'Logistica Inattiva');
  includesAnswer(page, 'Budget complessivo indicativo in euro');
  includesAnswer(page, 'Effettuare un sopralluogo a Muziki Factory');
  await editSection(page, 'contact');
  if (await sectionTitle(page, 'residency').getAttribute('aria-expanded') === 'false') {
    await sectionTitle(page, 'residency').press('Enter');
  }
  await panel(page, 'residency').waitFor();
  await panel(page, 'contact').waitFor();
  await sectionTitle(page, 'residency').click();
  await button(page, returnLabel).click();
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await choice(page, 'residenza').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await field(page, 'band-name').inputValue(), 'Gruppo Demo');
  assert.equal(await firstChecked(page, 'residency-for').count(), 0);
}));

test('vinyl minimum with undecided format and no inferred artist', () => scenario(async (page) => {
  await contactFromProductions(page, 'vinile');
  await heading(page, 'Dai una forma fisica alla tua musica.');
  await choose(page, 'Privato / Altro');
  await choose(page, 'No, è il mio primo vinile');
  await showSection(page, 'project');
  await inGroup(page, /^Che tipo di pubblicazione/, 'Da definire').click();
  await choose(page, 'Ho bisogno di una valutazione tecnica');
  await expectFieldError(page, 'release-artist');
  await field(page, 'release-artist').fill('Artista Demo');
  await showSection(page, 'disc');
  await choose(page, 'Non so ancora quale formato scegliere');
  await choose(page, 'Altro / da definire');
  await choose(page, 'Ho bisogno di un consiglio sulla tiratura');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Non so ancora quale formato scegliere');
  excludesAnswer(page, 'Colore e finitura');
  await button(page, 'Richiedi un preventivo').click();
  await completedRequest(page);
}));

test('vinyl visual preferences, custom run, side durations, packaging, artwork and independent dates', () => scenario(async (page) => {
  await open(page, '/contact?richiesta=vinile');
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Vinile Demo');
  await choose(page, 'Sì, conosco già il processo');
  await showSection(page, 'project');
  await absent(field(page, 'release-artist'));
  await choose(page, 'Album');
  await choose(page, 'Ho già i master preparati per il vinile');
  await inGroup(page, /^Hai già una suddivisione/, 'Sì').click();
  await field(page, 'side-description').fill('Vecchia suddivisione');
  await showSection(page, 'disc');
  const format = inGroup(page, /^Formato/, '7"');
  await format.focus();
  await format.press('Space');
  await format.press('ArrowRight');
  assert.equal(await firstChecked(page, 'format').inputValue(), '10');
  await choose(page, 'Doppio vinile');
  assert.equal(await field(page, 'pressing').isEnabled(), true);
  await choose(page, 'Altra');
  await field(page, 'custom-pressing').fill('0');
  await fieldError(page, 'custom-pressing').waitFor();
  await field(page, 'custom-pressing').fill('210');
  await choose(page, 'Nero');
  assert.equal(await page.locator('.vinyl-preview .black').count(), 2);
  await choose(page, 'Colorato');
  const swatch = inGroup(page, /^Preferenza cromatica/, 'Blu');
  await swatch.focus();
  await swatch.press('Space');
  assert.equal(await swatch.isChecked(), true);
  assert.equal(await page.locator('.vinyl-preview .colored').count(), 2);
  await choose(page, 'Effetto speciale');
  await absent(swatch);
  await field(page, 'special-effect').fill('Effetto Demo');
  await choose(page, 'Confezione personalizzata');
  await field(page, 'custom-packaging').fill('Confezione Demo');
  await activity(page, 'Booklet');
  await choose(page, 'Sì, ho tutti gli esecutivi pronti');
  await field(page, 'artwork-link').fill('https://example.test/stampa');
  await choose(page, 'Ho le grafiche, ma devono essere adattate alla stampa');
  await field(page, 'artwork-materials').fill('Adattamento Demo');
  await choose(page, 'Ho soltanto un concept grafico');
  await field(page, 'visual-references').fill('https://example.test/concept');
  await choose(page, 'Ho bisogno di sviluppare le grafiche');
  await absent(field(page, 'visual-references'));
  await activity(page, 'Preparazione audio e mastering');
  await activity(page, 'Nessun supporto aggiuntivo');
  assert.equal(await page.getByRole('checkbox', { name: 'Preparazione audio e mastering' }).isChecked(), false);
  await activity(page, 'Progettazione grafica');
  assert.equal(await page.getByRole('checkbox', { name: 'Nessun supporto aggiuntivo' }).isChecked(), false);
  await activity(page, 'Nessun supporto aggiuntivo');
  await flowLayout(page);
  await sectionTitle(page, 'project').click();
  await absent(field(page, 'side-description'));
  await field(page, 'side-a-minutes').fill('12');
  await field(page, 'side-c-seconds').fill('60');
  await fieldError(page, 'side-c-seconds').waitFor();
  await inGroup(page, /^Hai già una suddivisione/, 'No').click();
  await choose(page, 'Disco singolo');
  await inGroup(page, /^Hai già una suddivisione/, 'Sì').click();
  // Re-exposing the inactive invalid duration blocks the later section under focus.
  await field(page, 'side-a-minutes').fill('12');
  await choose(page, 'Doppio vinile');
  const projectLink = panel(page, 'disc').getByRole('link', { name: 'Vai alla sezione' });
  await focusIs(projectLink);
  assert.equal(await field(page, 'pressing').isDisabled(), true);
  await projectLink.press('Enter');
  assert.equal(await field(page, 'side-c-seconds').inputValue(), '60');
  await field(page, 'side-c-seconds').fill('45');
  assert.equal(await field(page, 'pressing').isEnabled(), true);
  await showSection(page, 'contact');
  await inGroup(page, /^Hai una data di uscita/, 'Sì').click();
  await field(page, 'release-date').fill('2027-04-04');
  await field(page, 'delivery-date').fill('2027-03-28');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, '04/04/2027');
  includesAnswer(page, '28/03/2027');
  includesAnswer(page, 'Secondi · Lato C');
  includesAnswer(page, 'Confezione Demo');
  excludesAnswer(page, 'Adattamento Demo');
  assert.equal(await panel(page, 'disc').locator('.vinyl-preview .special').count(), 2);
  await editSection(page, 'disc');
  await choose(page, 'Disco singolo');
  await assertReady(page);
  excludesAnswer(page, 'Secondi · Lato C');
  includesAnswer(page, 'Minuti · Lato A');
  assert.equal(await panel(page, 'disc').locator('.vinyl-preview .special').count(), 1);
  await button(page, 'Richiedi un preventivo').click();
  await completedRequest(page);
}, 390));

test('studio booking preferences, validation and branch changes before completion', () => scenario(async (page) => {
  await open(page, '/studios');
  await page.getByRole('link', { name: 'Richiedi uno spazio' }).click();
  await heading(page, 'Uno spazio per le tue idee.');
  assert.equal(await firstChecked(page, 'studio-purpose').inputValue(), 'use');
  await button(page, returnLabel).click();
  await selectorLayout(page);
  assert.equal(new URL(page.url()).search, '');
  await choice(page, 'studi').click();
  await sectionTitle(page, 'details').press('Enter');
  await panel(page, 'details').getByText('Le domande compariranno dopo la scelta in «La tua esigenza».').waitFor();
  assert.equal(await panel(page, 'details').locator('.contact-field').count(), 0);
  await absent(panel(page, 'details').locator('button[type="submit"]'));
  await panel(page, 'details').getByRole('link', { name: 'Vai alla sezione' }).press('Enter');
  await focusIs(sectionTitle(page, 'purpose'));
  await expectFieldError(page, 'studio-purpose');
  await choose(page, 'Utilizzare uno studio');
  assert.equal(await field(page, 'studio-activities').isEnabled(), true);
  await progress(page, '1 di 3 sezioni completate');
  await heading(page, 'Organizza la tua sessione');
  await activity(page, 'Registrazione di voci');
  await field(page, 'recording-details').fill('Voce Demo');
  await activity(page, 'Altro');
  await field(page, 'other-activity').fill('Attività Demo');
  await choose(page, 'Studio 1');
  await choose(page, 'Vorrei richiedere il supporto di un tecnico');
  await choose(page, 'Entrambe');
  await field(page, 'studio-gear-details').fill('Microfono Demo');
  await field(page, 'session-participants').fill('4');
  await choose(page, 'Più sessioni');
  await field(page, 'frequency-details').fill('Due a settimana');
  await choose(page, 'Alcune ore');
  await field(page, 'session-hours').fill('2.5');
  await choose(page, 'Ho già individuato delle date');
  await field(page, 'session-start').fill('2027-01-15');
  await field(page, 'session-end').fill('2027-01-14');
  await fieldError(page, 'session-end').waitFor();
  await field(page, 'session-end').fill('2027-01-17');
  await choose(page, 'Sì, ho un budget indicativo.');
  await field(page, 'budget-amount').fill('100');
  await showSection(page, 'contact');
  await choose(page, 'Privato / Altro');
  await contact(page);
  await field(page, 'additional-info').fill('Nota condivisa');
  await assertReady(page);
  await button(page, 'Richiedi disponibilità').waitFor();
  includesAnswer(page, 'Microfono Demo');
  await editSection(page, 'purpose');
  await choose(page, 'Visitare Muziki Factory');
  await progress(page, '3 di 3 sezioni completate');
  assert.equal(await field(page, 'email').inputValue(), 'referente@example.test');
  await assertReady(page);
  await button(page, 'Richiedi un sopralluogo').waitFor();
  excludesAnswer(page, 'Microfono Demo');
  assert.ok(requestSections(page).every(({ title }) => title !== 'Budget'));
  includesAnswer(page, 'Nota condivisa');
  await editSection(page, 'purpose');
  await choose(page, 'Utilizzare uno studio');
  await showSection(page, 'details');
  assert.equal(await field(page, 'studio-gear-details').inputValue(), 'Microfono Demo');
  await assertReady(page);
  includesAnswer(page, 'Microfono Demo');
  await button(page, 'Richiedi disponibilità').click();
  await completedRequest(page);
}));

test('visit, gear and general information with their own fields and actions', () => scenario(async (page) => {
  await open(page, '/studios');
  await page.getByRole('link', { name: 'Organizza una visita' }).click();
  await heading(page, 'La tua esigenza');
  assert.equal(await firstChecked(page, 'studio-purpose').inputValue(), 'visit');
  await progress(page, '2 di 3 sezioni completate');
  assert.equal(await sectionTitle(page, 'details').getAttribute('aria-expanded'), 'false');
  assert.equal(await field(page, 'email').isEnabled(), true);
  await showSection(page, 'details');
  await heading(page, 'Vieni a conoscerci.');
  await activity(page, 'La strumentazione');
  await field(page, 'visit-participants').fill('2');
  await choose(page, 'Ho in mente una data');
  await expectFieldError(page, 'visit-date');
  await field(page, 'visit-date').fill('2027-02-19');
  await field(page, 'additional-info').fill('Nota sulla visita');
  await absent(field(page, 'budget'));
  await showSection(page, 'contact');
  await absent(panel(page, 'contact').locator('#contact-field-additional-info'));
  assert.equal(await field(page, 'additional-info').isVisible(), false);
  await choose(page, 'Privato / Altro');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, '19/02/2027');
  assert.equal(requestTexts(page).filter((value) => value === 'Nota sulla visita').length, 1);
  await button(page, 'Richiedi un sopralluogo').click();
  await completedRequest(page);
  for (const [purpose, action] of [
    ['Informazioni sulla strumentazione', 'Richiedi informazioni sulla strumentazione'],
    ['Ricevere informazioni', 'Richiedi informazioni']
  ]) {
    await button(page, "Invia un'altra richiesta").click();
    await choice(page, 'studi').click();
    await heading(page, 'La tua esigenza');
    assert.equal(await firstChecked(page, 'studio-purpose').count(), 0);
    await choose(page, purpose);
    await panel(page, 'details').waitFor();
    await panel(page, 'purpose').waitFor();
    await showSection(page, 'details');
    await absent(field(page, 'budget'));
    await absent(field(page, 'session-period-type'));
    if (purpose === 'Informazioni sulla strumentazione') {
      await activity(page, 'Microfoni e preamplificatori');
      await field(page, 'gear-model').fill('Modello Demo');
      await choose(page, 'Registrazione di voci');
      await activity(page, 'Caratteristiche tecniche');
    } else {
      await field(page, 'studio-information').fill('Informazioni Demo');
      await field(page, 'materials').fill('https://example.test/studi');
    }
    await showSection(page, 'contact');
    await choose(page, 'Privato / Altro');
    assert.equal(await field(page, 'email').inputValue(), '');
    await contact(page);
    await assertReady(page);
    await flowLayout(page);
    await button(page, action).click();
    await completedRequest(page);
  }
}, 390));

test('orientation opens vinyl and studios on confirmation and transfers only compatible answers in memory', () => scenario(async (page) => {
  const outbound = [];
  page.on('request', (request) => outbound.push([request.method(), request.url(), request.postData()]));
  for (const [interest, destination, title] of [
    ['Realizzare un vinile', 'vinile', 'Dai una forma fisica alla tua musica.'],
    ['Utilizzare uno studio', 'studi', 'Uno spazio per le tue idee.']
  ]) {
    await open(page, orientation);
    await choose(page, 'Vorrei realizzare qualcosa in ambito musicale');
    await activity(page, interest);
    if (destination === 'studi') await activity(page, 'Sperimentare con strumenti e tecnologie');
    await field(page, 'idea').fill('Idea Fase Due');
    await field(page, 'materials').fill('https://example.test/fase-due');
    await showSection(page, 'profile');
    await choose(page, 'Band o collettivo');
    await field(page, 'band-name').fill('Band Fase Due');
    await contact(page, 'Referente Fase Due');
    await field(page, 'additional-info').fill('Nota Fase Due');
    await showSection(page, 'request');
    await button(page, 'Esplora questo percorso').click();
    await button(page, 'Continua la compilazione').click();
    await focusIs(button(page, 'Esplora questo percorso'));
    await button(page, 'Esplora questo percorso').click();
    await confirmation(page).getByRole('button', { name: 'Esplora questo percorso' }).click();
    await heading(page, title);
    assert.equal(new URL(page.url()).search, '?richiesta=' + destination);
    if (destination === 'vinile') {
      assert.equal(await field(page, 'band-name').inputValue(), 'Band Fase Due');
      await showSection(page, 'project');
      assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/fase-due');
      await absent(field(page, 'idea'));
      assert.equal(await firstChecked(page, 'release-type').count(), 0);
      await choose(page, 'EP');
      await choose(page, 'Ho completato il mix');
      await showSection(page, 'disc');
      assert.equal(await firstChecked(page, 'pressing').count(), 0);
      await choose(page, '12"');
      await choose(page, 'Disco singolo');
      await choose(page, '200');
      await showSection(page, 'contact');
    } else {
      assert.equal(await firstChecked(page, 'studio-purpose').count(), 0);
      await choose(page, 'Ricevere informazioni');
      await showSection(page, 'details');
      assert.equal(await field(page, 'idea').inputValue(), 'Idea Fase Due');
      assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/fase-due');
      assert.equal(await field(page, 'studio-information').inputValue(), '');
      await field(page, 'studio-information').fill('Domanda Fase Due');
      await showSection(page, 'contact');
      assert.equal(await field(page, 'band-name').inputValue(), 'Band Fase Due');
    }
    assert.equal(await field(page, 'name').inputValue(), 'Referente Fase Due');
    assert.equal(await field(page, 'additional-info').inputValue(), 'Nota Fase Due');
    await assertReady(page);
    await button(page, destination === 'vinile' ? 'Richiedi un preventivo' : 'Richiedi informazioni').click();
    await completedRequest(page);
  }
  assert.ok(outbound.every(([method, url, body]) => ['GET', 'HEAD'].includes(method)
    && !body && !/fase[-+% ]due|referente(?:%40|@)example/i.test(url)));
  assert.deepEqual(await page.context().cookies(), []);
  assert.deepEqual(await page.evaluate(async () => [
    Object.keys(localStorage), Object.keys(sessionStorage).filter((key) => !key.startsWith('sveltekit:')),
    await indexedDB.databases(), await caches.keys()
  ]), [[], [], [], []]);
}));

test('completion replaces the form history entry and leaves no editable draft', () => scenario(async (page) => {
  await open(page);
  await choice(page, 'studi').click();
  await choose(page, 'Ricevere informazioni');
  await showSection(page, 'details');
  await field(page, 'studio-information').fill('Risposta da cancellare');
  await showSection(page, 'contact');
  await choose(page, 'Privato / Altro');
  await contact(page);
  await assertReady(page);
  await button(page, 'Richiedi informazioni').click();
  await completedRequest(page);

  await travel(page, 'back');
  await selectorLayout(page);
  await travel(page, 'forward');
  await selectorLayout(page);
  await absent(confirmation(page));
  assert.equal(page.url(), new URL('/contact', base).href);
  await choice(page, 'studi').click();
  await heading(page, 'La tua esigenza');
  assert.equal(await firstChecked(page, 'studio-purpose').count(), 0);
  await choose(page, 'Ricevere informazioni');
  await showSection(page, 'details');
  assert.equal(await field(page, 'studio-information').inputValue(), '');

  await open(page, '/contact?richiesta=sconosciuta&esigenza=visit');
  await selectorLayout(page);
}));

const music = '/contact?richiesta=produzione';
const visual = '/contact?richiesta=audiovisivo';
const musicAction = 'Richiedi una proposta di produzione';
const visualAction = 'Richiedi una proposta creativa';
const checkbox = (page, name) => page.getByRole('checkbox', { name, exact: true });

async function musicProject(page, count) {
  await choose(page, 'Privato / Altro');
  await choose(page, 'Per un progetto personale o amatoriale');
  await showSection(page, 'project');
  await choose(page, 'Altro / da definire');
  if (count) await field(page, 'track-count').fill(count);
  else await activity(page, 'Da definire');
  await choose(page, "Ho un'idea musicale da sviluppare");
  await field(page, 'idea').fill('Descrizione musicale di prova');
}

async function visualProfile(page, client = 'Per il mio progetto artistico') {
  await choose(page, 'Privato / Altro');
  await choose(page, client);
  await showSection(page, 'concept');
  await heading(page, 'Il concept');
}

async function chooseConcept(page, description = 'Concept di prova da sviluppare') {
  await choose(page, 'Vorrei costruire il concept insieme a voi');
  await field(page, 'idea').fill(description);
  await showSection(page, 'production');
  await heading(page, 'La produzione');
}

async function observeDraft(page, markers) {
  const requests = [];
  const logs = [];
  page.on('request', (request) => requests.push([request.method(), request.url(), request.postData(), request.headers()]));
  page.on('console', (message) => logs.push(message.text()));
  const storage = () => page.context().storageState({ indexedDB: true });
  const session = () => page.evaluate(() => Object.fromEntries(
    Object.entries(sessionStorage).filter(([key]) => !key.startsWith('sveltekit:'))
  ));
  const initialStorage = await storage();
  const initialSession = await session();
  return async () => {
    assert.deepEqual(await storage(), initialStorage);
    assert.deepEqual(await session(), initialSession);
    const raw = JSON.stringify([requests, logs, page.url()]);
    for (const marker of markers) {
      assert.equal(raw.includes(marker), false);
      assert.equal(raw.includes(encodeURIComponent(marker)), false);
    }
    assert.equal(requests.some(([method, , body]) => !['GET', 'HEAD'].includes(method) || body), false);
  };
}

test('F04 contextual entry, exclusive guidance, minimum completion and draft protection on mobile', () => scenario(async (page) => {
  await contactFromProductions(page, 'produzione');
  await heading(page, 'Dai forma al tuo suono.');
  await focusIs(page.locator('#contact-path-title'));
  await belowHeader(page.locator('#contact-path-title'));
  await noPrototypeMessaging(page);
  await musicProject(page);
  await showSection(page, 'production');
  await heading(page, 'La produzione');
  await expectFieldError(page, 'music-activities');
  await belowHeader(field(page, 'music-activities'));
  await field(page, 'music-activities').press('Space');
  await heading(page, 'Scrittura e preproduzione');
  await activity(page, 'Non so ancora di quali interventi ho bisogno');
  assert.equal(await checkbox(page, 'Scrittura e preproduzione').isChecked(), false);
  await absent(field(page, 'writing-support'));
  await activity(page, 'Registrazione');
  assert.equal(await checkbox(page, 'Non so ancora di quali interventi ho bisogno').isChecked(), false);
  await activity(page, 'Non so ancora di quali interventi ho bisogno');
  await button(page, returnLabel).click();
  await focusIs(page.locator('#contact-confirm'));
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, returnLabel));
  assert.equal(await checkbox(page, 'Non so ancora di quali interventi ho bisogno').isChecked(), true);
  await flowLayout(page);
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Non so ancora di quali interventi ho bisogno');
  await button(page, musicAction).click();
  await completedRequest(page);
  await travel(page, 'back');
  await page.waitForURL(new URL('/services', base).href);
  await travel(page, 'forward');
  await selectorLayout(page);
}, 390));

const productionRoutes = [
  ['progetto-musicale', '/services/project-development', 'Raccontaci il tuo progetto', 'profile', 'Sviluppo del progetto musicale'],
  ['produzione', '/services/produzione-musicale', 'Raccontaci il tuo progetto', 'music-studio-preference', 'Produzione musicale'],
  ['residenza', '/residencies', 'Organizza la tua residenza', 'residency-for', 'Residenze artistiche'],
  ['vinile', '/services/vinile', 'Configura il tuo vinile', 'vinyl-experience', 'Produzione vinile'],
  ['audiovisivo', '/services/foto-video-live-session', 'Raccontaci la tua idea', 'visual-client', 'Foto, video e live session'],
  ['uscita', '/services/distribuzione-uscita', 'Prepara la tua uscita', 'release-history', 'Distribuzione e pubblicazione'],
  ['evento', '/services/eventi-progetti-culturali', 'Progettiamo il tuo evento', 'event-role', 'Eventi e progetti culturali']
];

for (const width of [1440, 390]) {
  test(`Produzioni accordion, link and embedded routes at ${width}px`, () => scenario(async (page) => {
    await open(page, '/services');
    const areas = page.locator('details[data-production]');
    assert.deepEqual(await areas.evaluateAll((items) => items.map((item) => item.dataset.production)),
      productionRoutes.slice(1).map(([id]) => id));
    assert.equal(await page.locator('details[open]').count(), 0);
    await areas.first().locator('.area-body [style*="aspect-ratio"]').waitFor({ state: 'hidden' });
    await areas.first().locator('summary').press('Enter');
    await areas.nth(1).locator('summary').press('Space');
    assert.equal(await page.locator('details[open]').count(), 2);
    await areas.first().locator('.area-body [style*="aspect-ratio"]').waitFor({ state: 'visible' });
    assert.equal(new URL(page.url()).pathname, '/services');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

    for (const [id, route] of productionRoutes) {
      const card = page.locator(`[data-production="${id}"]`);
      assert.equal(await card.locator('a').filter({ hasText: 'Scopri di più' }).getAttribute('href'), route);
      assert.equal(await card.locator('a').filter({ hasText: 'Contattaci' }).getAttribute('href'), '/contact?richiesta=' + id);
    }

    for (const [id, route, cta, firstStepField, editorialTitle] of productionRoutes) {
      await open(page, '/contact?richiesta=' + id);
      const contactTitle = await page.locator('#contact-path-title').textContent();
      const contactIntro = await page.locator('.contact-intro').textContent();
      const contactSections = await page.locator('.contact-section-label').allTextContents();
      await open(page, route);
      const formTitle = page.locator('#contact-path-title');
      assert.deepEqual(await page.getByRole('heading', { level: 1 }).allTextContents(), [editorialTitle]);
      assert.equal(await page.locator('.hero-photo [style*="aspect-ratio"]').count(), 1);
      assert.equal(await page.locator('[aria-labelledby="production-portfolio"] [style*="aspect-ratio"]').count(), 2);
      await absent(page.locator('#richiesta img, #richiesta [style*="aspect-ratio"]'));
      await absent(page.getByRole('heading', { name: 'Come iniziare', exact: true }));
      assert.equal(await formTitle.evaluate((element) => element.tagName), 'H2');
      const relatedHeading = page.getByRole('heading', { level: 2, name: 'Altri ambiti da esplorare' });
      assert.ok(await relatedHeading.evaluate((element) =>
        element.getBoundingClientRect().top - document.getElementById('richiesta').getBoundingClientRect().bottom >= 24
      ));
      assert.equal(await page.evaluate(() => window.scrollY), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.equal(await formTitle.textContent(), contactTitle, id);
      assert.equal(await page.locator('#richiesta .contact-intro').textContent(), contactIntro, id);
      assert.deepEqual(await page.locator('#richiesta .contact-section-label').allTextContents(), contactSections, id);
      assert.equal(await page.locator('#richiesta .contact-section-toggle[aria-expanded="true"]').count(), 1);
      assert.equal(await page.locator('#richiesta .contact-final button').count(), 0);
      await field(page, firstStepField).waitFor();
      await absent(page.locator('.contact-selector'));
      await absent(button(page, returnLabel));
      await page.getByRole('link', { name: cta, exact: true }).press('Enter');
      await focusIs(formTitle);
      await belowHeader(formTitle);
      assert.equal(new URL(page.url()).pathname, route, id);
      await heading(page, 'Conosciamoci');
      const finalSection = page.locator('#richiesta .contact-section-toggle').last();
      await finalSection.press('Enter');
      assert.equal(await field(page, 'email').isVisible(), true);
      assert.equal(await field(page, 'email').isDisabled(), true);
      assert.equal(await field(page, firstStepField).isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    await open(page, '/residencies#richiesta');
    await focusIs(page.locator('#contact-path-title'));
    await belowHeader(page.locator('#contact-path-title'));
    assert.equal((await page.request.get(new URL('/services/residencies', base).href)).status(), 404);
  }, width));
}

test('the contextual header stays above the form when the mobile keyboard changes the visual viewport', () => scenario(async (page) => {
  await open(page, project);
  await passFormTitle(page);
  await headerAtTop(page, 'Sviluppare un progetto musicale');
  await choose(page, 'Artista solista / interprete');
  await field(page, 'idea').focus();
  await page.evaluate(() => {
    const viewport = window.visualViewport;
    Object.defineProperty(viewport, 'height', { configurable: true, value: viewport.height - 250 });
    viewport.dispatchEvent(new Event('resize'));
  });
  await headerAtTop(page, 'Sviluppare un progetto musicale');
  await focusIs(field(page, 'idea'));
  await belowProgress(field(page, 'idea'));
}, 390, true));

test('Produzioni link to existing collective profiles, artist pages and editorial routes', () => scenario(async (page) => {
  const expectedLinks = [
    ['/services', ['/about#chi-fa-parte-di-dr', '/studios#studi-di-produzione']],
    ['/services/project-development', ['/residencies', '/services/produzione-musicale', '/services/vinile', '/services/distribuzione-uscita', '/services/foto-video-live-session', '/services/eventi-progetti-culturali']],
    ['/services/produzione-musicale', ['/studios#studi-di-produzione', '/about#cristian-buccioli', '/about#neel', '/artists/neel', '/about#nicholas-rutigliano', '/about#claudio-giordano', '/about#michael-tonanzi']],
    ['/residencies', ['/studios#ambienti-di-lavoro', '/services/produzione-musicale']],
    ['/services/vinile', ['/studios#afg', '/studios#studi-di-produzione', '/about#andrea-ferrari', '/about#micol-salomone', '/about#rete']],
    ['/services/foto-video-live-session', ['/about#jacopo-mancini', '/about#nicholas-rutigliano', '/about#rete']],
    ['/services/distribuzione-uscita', ['/about#rete', '/artists/quattordici', '/artists/numa-e-i-numeri-a-caso', '/artists/marco-russo']],
    ['/services/eventi-progetti-culturali', ['/events', '/about#michael-tonanzi', '/about#luca-giordano']]
  ];
  for (const [source, destinations] of expectedLinks) {
    await open(page, source);
    const links = await page.locator('main a[href]').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
    for (const destination of destinations) assert.ok(links.includes(destination), source + ' → ' + destination);
  }
  for (const destination of new Set(expectedLinks.flatMap(([, destinations]) => destinations))) {
    const response = await page.request.get(new URL(destination, base).href);
    assert.equal(response.status(), 200, destination);
    const id = new URL(destination, base).hash.slice(1);
    if (id) assert.ok((await response.text()).includes('id="' + id + '"'), destination);
  }
}));

test('optional formats and pasted numbers affect validity while feedback remains contextual', () => scenario(async (page) => {
  await open(page, music);
  await musicProject(page, '5');
  await progress(page, '2 di 4 sezioni completate');
  const materials = field(page, 'materials');
  await materials.fill('https://');
  await progress(page, '1 di 4 sezioni completate');
  await absent(fieldError(page, 'materials'));
  await expectFieldError(page, 'materials');
  await materials.fill('https://example.test/bozza');
  await absent(fieldError(page, 'materials'));
  await progress(page, '2 di 4 sezioni completate');
  await materials.fill('');
  await progress(page, '2 di 4 sezioni completate');
  const quantity = field(page, 'track-count');
  await quantity.fill('3e');
  await absent(fieldError(page, 'track-count'));
  await progress(page, '1 di 4 sezioni completate');
  await quantity.evaluate((input) => {
    input.value = '3abc';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: '3abc' }));
  });
  await fieldError(page, 'track-count').waitFor();
  assert.equal(await quantity.inputValue(), '3abc');
  await quantity.fill('3');
  await absent(fieldError(page, 'track-count'));
  await progress(page, '2 di 4 sezioni completate');
  await belowProgress(quantity);
}));

async function belowProgress(control) {
  assert.equal(await control.evaluate((node) => {
    const header = document.querySelector('.contact-header-visible') ?? document.querySelector('.dr-header');
    return node.getBoundingClientRect().top + 1 >= header.getBoundingClientRect().bottom;
  }), true);
}

for (const width of [1440, 390]) {
  test(`contextual header follows the form title and scroll at ${width}px`, () => scenario(async (page) => {
    await open(page, project);
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await passFormTitle(page);
    await headerAtTop(page, 'Sviluppare un progetto musicale');
    if (width === 390) {
      await button(page, 'Menu').press('Enter');
      const link = page.locator('#site-menu a').first();
      await link.waitFor();
      assert.equal(await link.evaluate((node) => {
        const { left, top, width, height } = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(left + width / 2, top + height / 2));
      }), true);
      await button(page, 'Chiudi').press('Enter');
      await headerAtTop(page, 'Sviluppare un progetto musicale');
    }
    await choose(page, 'Artista solista / interprete');
    await field(page, 'idea').evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await headerAtTop(page, 'Sviluppare un progetto musicale');
    await field(page, 'idea').press('Tab');
    await belowProgress(page.locator(':focus'));
    await page.evaluate(() => scrollTo(0, 0));
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await passFormTitle(page);
    await headerAtTop(page, 'Sviluppare un progetto musicale');
    await absent(page.locator('.contact-progress-slot, .contact-progress-floating, .contact-final button'));
  }, width));

  test(`contextual header uses the embedded form title at ${width}px`, () => scenario(async (page) => {
    await open(page, '/services/produzione-musicale');
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await page.getByRole('link', { name: 'Raccontaci il tuo progetto', exact: true }).press('Enter');
    await focusIs(page.locator('#contact-path-title'));
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await passFormTitle(page);
    await headerAtTop(page, 'Una produzione musicale');
    await sectionTitle(page, 'contact').press('Enter');
    await field(page, 'email').evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await headerAtTop(page, 'Una produzione musicale');
    await page.setViewportSize({ width, height: 400 });
    await page.locator('.dr-detail-links').evaluate((node) => node.scrollIntoView({ block: 'start' }));
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => scrollTo(0, 0));
    await contextualHeader(page).waitFor({ state: 'hidden' });
    await passFormTitle(page);
    await headerAtTop(page, 'Una produzione musicale');
  }, width));
}

for (const width of [1440, 390]) {
  test(`Embedded draft exit stays modal at the header and preserves history at ${width}px`, () => scenario(async (page) => {
    const route = '/services/produzione-musicale';
    const musicUrl = new URL(route, base).href;
    const artistUrl = new URL('/artists', base).href;
    const servicesUrl = new URL('/services', base).href;
    await open(page, '/services');
    const area = page.locator('[data-production="produzione"]');
    await area.locator('summary').press('Enter');
    await area.getByRole('link', { name: 'Scopri di più' }).press('Enter');
    await page.waitForURL(musicUrl);
    await musicProject(page);
    await showSection(page, 'production');
    await expectFieldError(page, 'music-activities');
    const error = fieldError(page, 'music-activities');
    await error.waitFor();
    const errorCopy = await error.textContent();

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    if (width === 390) await button(page, 'Menu').press('Enter');
    const artistMenu = page.locator('#site-menu a[href="/artists"]');
    await artistMenu.press('Enter');
    const modal = page.getByRole('dialog', { name: exitPrompt });
    await modal.waitFor();
    await hasText(page, 'Hai iniziato a compilare il form. Se esci da questa pagina, le modifiche non verranno conservate.');
    assert.equal(await modal.evaluate((dialog) => {
      const { left, top, width, height } = dialog.getBoundingClientRect();
      return dialog.matches(':modal') && !dialog.closest('#richiesta')
        && Math.abs(left + width / 2 - innerWidth / 2) <= 1
        && Math.abs(top + height / 2 - innerHeight / 2) <= 1;
    }), true);
    assert.equal(await page.evaluate(() => scrollY), 0);
    await focusIs(page.locator('#contact-confirm'));
    await page.keyboard.press('Shift+Tab');
    await focusIs(button(page, abandonDraft));
    await page.keyboard.press('Tab');
    await focusIs(button(page, continueDraft));
    await page.keyboard.press('Shift+Tab');
    await focusIs(button(page, abandonDraft));
    await page.mouse.click(10, 10);
    await modal.waitFor();
    assert.equal(page.url(), musicUrl);
    await page.keyboard.press('Escape');
    await absent(modal);
    await focusIs(artistMenu);
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.equal(await error.textContent(), errorCopy);
    await heading(page, 'La produzione');
    if (width === 390) {
      assert.equal(await button(page, 'Chiudi').getAttribute('aria-expanded'), 'true');
      await button(page, 'Chiudi').click();
    }

    for (const href of ['/studios#studi-di-produzione', '/artists/neel', '/services/vinile']) {
      const link = page.locator('main a[href="' + href + '"]');
      await link.press('Enter');
      await modal.waitFor();
      await button(page, continueDraft).press('Enter');
      await focusIs(link);
      assert.equal(page.url(), musicUrl);
      assert.equal(await error.textContent(), errorCopy);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    if (width === 390) await button(page, 'Menu').press('Enter');
    await artistMenu.press('Enter');
    await modal.waitFor();
    await button(page, abandonDraft).press('Enter');
    await page.waitForURL(artistUrl);
    await page.locator('#richiesta').waitFor({ state: 'detached' });
    await absent(modal);
    if (width === 390) assert.equal(await button(page, 'Menu').getAttribute('aria-expanded'), 'false');

    await travel(page, 'back');
    await page.waitForURL(musicUrl);
    await heading(page, 'Conosciamoci');
    assert.equal(await field(page, 'stage-name').count(), 0);
    await button(page, 'Preferisco questo studio: Enisslab').press('Enter');
    await travel(page, 'forward');
    await modal.waitFor();
    await page.waitForURL(musicUrl);
    await page.keyboard.press('Escape');
    await absent(modal);
    assert.equal(await page.getByRole('radio', { name: 'Enisslab' }).isChecked(), true);
    await travel(page, 'forward');
    await modal.waitFor();
    await button(page, abandonDraft).press('Enter');
    await page.waitForURL(artistUrl);
    await page.locator('#richiesta').waitFor({ state: 'detached' });
    await absent(modal);
    await travel(page, 'back');
    await page.waitForURL(musicUrl);
    await heading(page, 'Conosciamoci');
    await firstChecked(page, 'music-studio-preference').waitFor({ state: 'detached' });
    await travel(page, 'back');
    await page.waitForURL(servicesUrl);
    await absent(modal);
  }, width));
}

test('Reload uses native draft protection', () => scenario(async (page) => {
  await open(page, orientation);
  const answer = page.getByRole('radio', { name: "Ho un'altra richiesta", exact: true });
  await answer.check();

  const reloadPrompt = page.waitForEvent('dialog');
  const reload = page.evaluate(() => { window.location.reload(); });
  const reloadDialog = await reloadPrompt;
  assert.equal(reloadDialog.type(), 'beforeunload');
  await reloadDialog.dismiss();
  await reload;
  assert.equal(await answer.isChecked(), true);
  await absent(confirmation(page));
}));

test('F04 embedded studio choice preserves errors and draft, completes locally and resets', () => scenario(async (page) => {
  const route = '/services/produzione-musicale';
  await open(page, '/services');
  const area = page.locator('[data-production="produzione"]');
  await area.locator('summary').press('Enter');
  await area.getByRole('link', { name: 'Scopri di più' }).press('Enter');
  await page.waitForURL(new URL(route, base).href);
  const checkDraft = await observeDraft(page, ['Descrizione musicale di prova', 'referente@example.test']);
  const formTitle = page.locator('#contact-path-title');
  const preference = page.locator('.contact-studio-preference');
  await absent(preference);
  await button(page, 'Preferisco questo studio: Quiet Chaos').press('Enter');
  await focusIs(formTitle);
  await belowHeader(formTitle);
  assert.equal(await page.getByRole('radio', { name: 'Quiet Chaos' }).isChecked(), true);
  await musicProject(page);
  await showSection(page, 'production');
  await expectFieldError(page, 'music-activities');
  const invalidMessage = page.locator('#contact-field-music-activities-error');
  const errorCopy = await invalidMessage.textContent();
  await button(page, 'Preferisco questo studio: Enisslab').press('Enter');
  await focusIs(formTitle);
  await heading(page, 'La produzione');
  assert.equal(await invalidMessage.textContent(), errorCopy);
  assert.match(await preference.textContent(), /Enisslab/);

  assert.equal(await field(page, 'music-activities').isEnabled(), true);
  assert.equal(await field(page, 'music-activities').isEnabled(), true);
  assert.equal(await invalidMessage.textContent(), errorCopy);
  await activity(page, 'Non so ancora di quali interventi ho bisogno');
  const topCta = page.getByRole('link', { name: 'Raccontaci il tuo progetto', exact: true });
  await topCta.press('Enter');
  await focusIs(formTitle);
  await belowHeader(formTitle);
  await travel(page, 'back');
  assert.equal(new URL(page.url()).pathname, route);
  await travel(page, 'back');
  await focusIs(page.locator('#contact-confirm'));
  await button(page, continueDraft).press('Enter');
  assert.equal(await checkbox(page, 'Non so ancora di quali interventi ho bisogno').isChecked(), true);
  const related = page.getByRole('link', { name: 'Produzione vinile', exact: true });
  await related.press('Enter');
  await focusIs(page.locator('#contact-confirm'));
  await button(page, continueDraft).press('Enter');
  await focusIs(related);
  assert.equal(await checkbox(page, 'Non so ancora di quali interventi ho bisogno').isChecked(), true);
  await preference.getByRole('button').press('Enter');
  await heading(page, 'Conosciamoci');
  assert.equal(await page.getByRole('radio', { name: 'Enisslab' }).isChecked(), true);
  await choose(page, 'Vorrei valutare insieme le alternative');
  assert.equal(await field(page, 'idea').inputValue(), 'Descrizione musicale di prova');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Vorrei valutare insieme le alternative');
  await button(page, 'Modifica preferenza sullo studio').press('Enter');
  await choose(page, 'Bimbo Records');
  await assertReady(page);
  includesAnswer(page, 'Bimbo Records');
  await button(page, musicAction).press('Enter');
  await focusIs(page.getByRole('heading', { name: 'Richiesta inviata.' }));
  await page.getByRole('heading', { level: 1, name: 'Produzione musicale', exact: true }).waitFor();
  await absent(formTitle);
  assert.equal(new URL(page.url()).pathname, route);
  await checkDraft();
  const completion = page.getByRole('region', { name: 'Richiesta inviata.' });
  assert.equal(await completion.getByRole('link', { name: 'Torna alla home' }).getAttribute('href'), '/');
  await completion.getByRole('link', { name: "Invia un'altra richiesta" }).press('Enter');
  await selectorLayout(page);
  await absent(confirmation(page));
  await choice(page, 'produzione').press('Enter');
  await heading(page, 'Conosciamoci');
  await absent(preference);
  assert.equal(await firstChecked(page, 'music-studio-preference').count(), 0);
  await choose(page, 'Quiet Chaos');
  assert.match(await preference.textContent(), /Quiet Chaos/);
}, 390));

test('F04 standalone mix and mastering, partial counts with an unknown total and editable prefills', () => scenario(async (page) => {
  for (const activityId of ['mix', 'mastering']) {
    const url = music + '&attivita=' + activityId + '&attivita=guidance&attivita=invalid&attivita=' + activityId;
    await open(page, url);
    await heading(page, 'Dai forma al tuo suono.');
    await button(page, returnLabel).click();
    await selectorLayout(page);
    await absent(confirmation(page));
    await open(page, url);
    await musicProject(page);
    await showSection(page, 'production');
    assert.deepEqual(await group(page, /^Su quali aspetti vuoi lavorare/).getByRole('checkbox', { checked: true }).all()
      .then((items) => Promise.all(items.map((item) => item.getAttribute('aria-label')))),
    [activityId === 'mix' ? 'Mix' : 'Mastering']);
    await choose(page, 'Solo parte del repertorio');
    await group(page, /^Su quali aspetti vuoi lavorare/).getByRole('checkbox', { name: activityId === 'mix' ? 'Mix' : 'Mastering', exact: true }).uncheck();
    await absent(field(page, activityId + '-track-count'));
    await activity(page, activityId === 'mix' ? 'Mix' : 'Mastering');
    await activity(page, 'Da definire');
    if (activityId === 'mix') {
      await absent(field(page, 'mix-final'));
      await inGroup(page, /^Hai già completato le registrazioni/, 'No').click();
    } else {
      await absent(field(page, 'recordings-complete'));
      await choose(page, 'Altro / da definire');
      await expectFieldError(page, 'mix-final');
      await inGroup(page, /^I mix sono definitivi/, 'No').click();
    }
    await showSection(page, 'contact');
    await contact(page);
    await assertReady(page);
    includesAnswer(page, 'Numero di brani per questo intervento');
    await button(page, musicAction).click();
    await completedRequest(page);
    assert.equal(new URL(page.url()).search, '');
  }
}));

test('F04 all interventions in order, dependent validation and inactive request values', () => scenario(async (page) => {
  await open(page, music);
  const checkDraft = await observeDraft(page, ['Descrizione musicale di prova', 'referente@example.test', 'Strumento di prova']);
  await musicProject(page, '3');
  await panel(page, 'production').waitFor();
  await panel(page, 'project').waitFor();
  await field(page, 'materials').fill('https://example.test/recordings');
  await showSection(page, 'production');
  const interventions = ['Scrittura e preproduzione', 'Produzione musicale', 'Registrazione', 'Editing audio', 'Mix', 'Mastering'];
  for (const label of [...interventions].reverse()) await activity(page, label);
  assert.deepEqual(await panel(page, 'production').locator('.contact-field-group h4').allTextContents(), interventions);
  await field(page, 'writing-scope').locator('..').locator('..').getByRole('radio', { name: 'Solo parte del repertorio' }).click();
  await field(page, 'writing-track-count').fill('4');
  await fieldError(page, 'writing-track-count').waitFor();
  await hasText(page, 'Il numero di brani per questo intervento non può superare il totale.');
  await field(page, 'writing-track-count').fill('2');
  await activity(page, 'Arrangiamento');
  await choose(page, 'Completamento o revisione di una produzione esistente');
  await activity(page, 'Voce');
  await group(page, /^Che cosa devi registrare/).getByRole('checkbox', { name: 'Altro', exact: true }).check();
  await choose(page, 'In presa diretta');
  await choose(page, 'Entrambe');
  await field(page, 'desired-gear').fill('Microfoni di prova');
  await field(page, 'recording-musicians').fill('3');
  await activity(page, 'Editing ritmico');
  await activity(page, 'Ho bisogno di una valutazione');
  assert.equal(await checkbox(page, 'Editing ritmico').isChecked(), false);
  await inGroup(page, /^Hai già le registrazioni separate/, 'Sì').click();
  await absent(field(page, 'recordings-link'));
  await inGroup(page, /^Hai già completato le registrazioni/, 'No').click();
  await choose(page, 'Più supporti differenti');
  await expectFieldError(page, 'other-instruments');
  await field(page, 'other-instruments').fill('Strumento di prova');
  await expectFieldError(page, 'master-supports');
  await activity(page, 'Distribuzione digitale e streaming');
  await activity(page, 'Vinile');
  await activity(page, 'CD');
  await showSection(page, 'contact');
  await heading(page, 'Tempistiche e contatti');
  await field(page, 'release-date').fill('2027-05-01');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Microfoni di prova');
  includesAnswer(page, 'Distribuzione digitale e streaming, Vinile, CD');
  includesAnswer(page, '01/05/2027');
  await editSection(page, 'project');
  await field(page, 'track-count').fill('1');
  await progress(page, '3 di 4 sezioni completate');
  assert.match(await status(page, 'production'), /Da rivedere/);
  assert.match(await status(page, 'contact'), /Completata.*Sola consultazione/s);
  await absent(page.locator('.contact-final button'));
  await panel(page, 'project').getByRole('link', { name: 'Vai a La produzione' }).click();
  await focusIs(sectionTitle(page, 'production'));
  assert.equal(await field(page, 'writing-track-count').inputValue(), '2');
  assert.equal(await field(page, 'writing-track-count').isEnabled(), true);
  await hasText(page, 'Il numero di brani per questo intervento non può superare il totale.');
  await field(page, 'writing-track-count').fill('1');
  await absent(fieldError(page, 'writing-track-count'));
  await progress(page, '4 di 4 sezioni completate');
  assert.match(await status(page, 'production'), /Completata/);
  await checkbox(page, 'Registrazione').uncheck();
  await absent(field(page, 'other-instruments'));
  await absent(field(page, 'desired-gear'));
  await hasText(page, 'Le risposte per «Registrazione» non saranno incluse nella richiesta. Verranno ripristinate se selezioni nuovamente l’opzione.');
  await checkbox(page, 'Registrazione').check();
  assert.equal(await field(page, 'other-instruments').inputValue(), 'Strumento di prova');
  assert.equal(await field(page, 'desired-gear').inputValue(), 'Microfoni di prova');
  await checkbox(page, 'Registrazione').uncheck();
  await assertReady(page);
  excludesAnswer(page, 'Strumento di prova');
  excludesAnswer(page, 'Microfoni di prova');
  await editSection(page, 'project');
  await checkbox(page, 'Mix').uncheck();
  assert.equal(await field(page, 'mix-final').getAttribute('required'), '');
  await expectFieldError(page, 'mix-final');
  await inGroup(page, /^I mix sono definitivi/, 'Da verificare').click();
  await assertReady(page);
  await button(page, musicAction).click();
  await completedRequest(page);
  await checkDraft();
}));

test('F05 only shooting from its contextual CTA, external location and return to choices', () => scenario(async (page) => {
  await contactFromProductions(page, 'audiovisivo');
  await heading(page, "Dai un'immagine al tuo suono.");
  await visualProfile(page);
  await activity(page, 'Shooting fotografico');
  await chooseConcept(page);
  await absent(field(page, 'song-title'));
  await absent(field(page, 'session-audio'));
  await absent(field(page, 'performance-type'));
  await absent(field(page, 'campaign'));
  await activity(page, 'Press kit');
  await inGroup(page, /^Dove vorresti realizzare lo shooting/, 'Location esterna').click();
  await field(page, 'desired-location').fill('Location fotografica di prova');
  await inGroup(page, /^Dove vorresti realizzare lo shooting/, 'Da individuare').click();
  await absent(field(page, 'desired-location'));
  await inGroup(page, /^Dove vorresti realizzare lo shooting/, 'Location esterna').click();
  assert.equal(await field(page, 'desired-location').inputValue(), 'Location fotografica di prova');
  await activity(page, 'Styling');
  await field(page, 'photo-count').fill('12');
  await showSection(page, 'contact');
  await heading(page, 'Consegna e contatti');
  await absent(field(page, 'visual-formats'));
  await choose(page, 'Ho un periodo indicativo');
  await contact(page);
  await expectFieldError(page, 'delivery-period');
  await field(page, 'delivery-period').fill('Primavera');
  await assertReady(page);
  includesAnswer(page, 'Location fotografica di prova');
  includesAnswer(page, 'Quante immagini finali vorresti ricevere?');
  await editSection(page, 'concept');
  await focusIs(sectionTitle(page, 'concept'));
  await sectionTitle(page, 'profile').click();
  await sectionTitle(page, 'profile').click();
  await panel(page, 'concept').waitFor();
  await button(page, returnLabel).click();
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, returnLabel));
  assert.equal(await checkbox(page, 'Shooting fotografico').isChecked(), true);
  await button(page, returnLabel).click();
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await focusIs(choice(page, 'audiovisivo'));
  await choice(page, 'audiovisivo').click();
  await visualProfile(page);
  assert.equal(await checkbox(page, 'Shooting fotografico').isChecked(), false);
}));

test('F05 clip and social use one concept, visual ratios by keyboard and no draft traffic on mobile', () => scenario(async (page) => {
  await open(page, visual + '&tipo=music-video&tipo=social&tipo=invalid');
  const checkDraft = await observeDraft(page, ['Concept di prova da sviluppare', 'referente@example.test', 'Estratto di prova']);
  await visualProfile(page);
  assert.equal(await checkbox(page, 'Videoclip').isChecked(), true);
  assert.equal(await checkbox(page, 'Contenuti social e promozionali').isChecked(), true);
  assert.equal(await group(page, /^Che cosa vuoi realizzare/).getByRole('checkbox', { checked: true }).count(), 2);
  await expectFieldError(page, 'concept-state');
  await choose(page, 'Sì, ho già un concept preciso');
  await field(page, 'defined-concept').fill('Trattamento da escludere');
  await field(page, 'concept-link').fill('https://example.test/treatment');
  await choose(page, 'Ho delle idee e dei riferimenti da sviluppare');
  await absent(field(page, 'defined-concept'));
  await field(page, 'concept-development').fill('Riferimento da escludere');
  await field(page, 'visual-references').fill('link non valido');
  await expectFieldError(page, 'visual-references');
  await sectionTitle(page, 'profile').click();
  await sectionTitle(page, 'profile').click();
  assert.equal(await field(page, 'visual-references').inputValue(), 'link non valido');
  await chooseConcept(page);
  await flowLayout(page);
  await choose(page, 'Ancora in produzione');
  await field(page, 'clip-minutes').fill('2');
  await field(page, 'clip-seconds').fill('60');
  await fieldError(page, 'clip-seconds').waitFor();
  await field(page, 'clip-seconds').fill('35');
  await field(page, 'song-title').fill('Estratto di prova');
  await activity(page, 'Artista');
  await activity(page, 'Nessuna persona');
  assert.equal(await checkbox(page, 'Artista').isChecked(), false);
  await activity(page, 'Estratti');
  await activity(page, 'Instagram');
  await choose(page, 'Da individuare insieme');
  await field(page, 'production-differences').fill('Estratti ricavati dal videoclip');
  await showSection(page, 'contact');
  await heading(page, 'Consegna e contatti');
  const horizontal = checkbox(page, 'Orizzontale 16:9');
  await horizontal.focus();
  await horizontal.press('Space');
  await focusIs(horizontal);
  assert.equal(await horizontal.isChecked(), true);
  await activity(page, 'Verticale 9:16');
  await activity(page, 'Quadrato 1:1');
  const ratios = await page.locator('.contact-ratio').evaluateAll((nodes) => nodes.map((node) => {
    const { width, height } = node.getBoundingClientRect();
    return width / height;
  }));
  [16 / 9, 9 / 16, 1].forEach((ratio, index) => assert.ok(Math.abs(ratios[index] - ratio) < 0.02));
  await activity(page, 'Vorrei farmi consigliare sui formati');
  assert.equal(await horizontal.isChecked(), false);
  await activity(page, 'Verticale 9:16');
  assert.equal(await checkbox(page, 'Vorrei farmi consigliare sui formati').isChecked(), false);
  await choose(page, 'Sì, ho una data precisa');
  await contact(page);
  await expectFieldError(page, 'delivery-date');
  await field(page, 'delivery-date').fill('2027-06-02');
  await flowLayout(page);
  await assertReady(page);
  includesAnswer(page, 'Videoclip, Contenuti social e promozionali');
  includesAnswer(page, 'Verticale 9:16');
  includesAnswer(page, 'Estratti ricavati dal videoclip');
  excludesAnswer(page, 'Trattamento da escludere');
  excludesAnswer(page, 'Riferimento da escludere');
  await button(page, visualAction).click();
  await completedRequest(page);
  await checkDraft();
  await button(page, "Invia un'altra richiesta").click();
  await selectorLayout(page);
  await choice(page, 'audiovisivo').click();
  await visualProfile(page);
  assert.equal(await checkbox(page, 'Videoclip').isChecked(), false);
  await choose(page, 'Vorrei costruire il concept insieme a voi');
  assert.equal(await field(page, 'idea').inputValue(), '');
}, 390));

test('F05 live session and shooting share location, participants and lineup', () => scenario(async (page) => {
  await open(page, visual);
  await visualProfile(page);
  await activity(page, 'Live session');
  await activity(page, 'Shooting fotografico');
  await chooseConcept(page);
  await choose(page, 'Più brani');
  await field(page, 'performance-tracks').fill('3');
  await choose(page, 'Un set completo');
  await absent(field(page, 'performance-tracks'));
  await field(page, 'set-duration').fill('12.5');
  await field(page, 'lineup').fill('Voce e synth');
  await field(page, 'participant-count').fill('2');
  await absent(page.getByText('Quante persone saranno fotografate?', { exact: true }));
  await absent(field(page, 'shooting-location'));
  await choose(page, 'In una location esterna');
  await field(page, 'desired-location').fill('Location condivisa');
  await field(page, 'production-differences').fill('Una persona aggiuntiva nello shooting');
  await choose(page, 'Registrazione audio e video della performance dal vivo');
  await activity(page, 'Foto di gruppo');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Location condivisa');
  assert.equal(requestTexts(page).filter((value) => value === 'Location condivisa').length, 1);
  excludesAnswer(page, 'Numero indicativo di brani');
  includesAnswer(page, 'Voce e synth');
  await button(page, visualAction).click();
  await completedRequest(page);
}));

test('F05 documentary, event and advertising briefs leave the request when their trigger is removed', () => scenario(async (page) => {
  await open(page, visual);
  await visualProfile(page);
  await activity(page, 'Documentario e storytelling');
  await activity(page, 'Documentazione di un evento');
  await activity(page, 'Produzione pubblicitaria');
  await group(page, /^Che cosa vuoi realizzare/).getByRole('checkbox', { name: 'Altro / da definire', exact: true }).check();
  await field(page, 'other-content').fill('Altra tipologia di prova');
  await choose(page, 'Sì, ho già un concept preciso');
  await expectFieldError(page, 'defined-concept');
  await field(page, 'defined-concept').fill('Concept già definito di prova');
  await showSection(page, 'production');
  await field(page, 'documentary-story').fill('Racconto di prova');
  await field(page, 'documentary-duration').fill('Da definire');
  await choose(page, 'Festival');
  await field(page, 'event-date').fill('2027-08-02');
  await field(page, 'desired-location').fill('Luogo di prova');
  await field(page, 'event-duration').fill('1.5');
  await activity(page, 'Recap video');
  await field(page, 'campaign').fill('Campagna da rimuovere');
  await field(page, 'campaign-use-terms').fill('Territorio di prova');
  await showSection(page, 'contact');
  await activity(page, 'Orizzontale 16:9');
  await contact(page);
  await assertReady(page);
  for (const value of ['Racconto di prova', 'Luogo di prova', '02/08/2027', 'Campagna da rimuovere', 'Territorio di prova', 'Altra tipologia di prova', 'Orizzontale 16:9']) {
    includesAnswer(page, value);
  }
  await editSection(page, 'concept');
  for (const label of ['Documentario e storytelling', 'Documentazione di un evento', 'Produzione pubblicitaria']) {
    await checkbox(page, label).uncheck();
  }
  await absent(field(page, 'other-content'));
  await assertReady(page);
  for (const value of ['Racconto di prova', 'Luogo di prova', '02/08/2027', 'Campagna da rimuovere', 'Territorio di prova', 'Altra tipologia di prova', 'Orizzontale 16:9']) {
    excludesAnswer(page, value);
  }
  await button(page, visualAction).click();
  await completedRequest(page);
  await page.getByRole('link', { name: 'Torna alla home', exact: true }).click();
  await page.waitForURL(new URL('/', base).href);
}));

test('F05 brand or agency activates advertising without a separate concept, client or repeated channel', () => scenario(async (page) => {
  await open(page, visual);
  await choose(page, 'Agenzia creativa o brand');
  await choose(page, 'Per un brand o una campagna');
  await expectFieldError(page, 'company-name');
  await field(page, 'company-name').fill('Agenzia di prova');
  await field(page, 'represented-artist').fill('Cliente di prova');
  await showSection(page, 'concept');
  await activity(page, 'Contenuti social e promozionali');
  await choose(page, 'Ho delle idee e dei riferimenti da sviluppare');
  await field(page, 'concept-development').fill('Concept di campagna');
  await showSection(page, 'production');
  await field(page, 'campaign').fill('Prodotto di prova');
  await activity(page, 'Web');
  await activity(page, 'Sito web');
  await absent(checkbox(page, 'Web'));
  await activity(page, 'Instagram');
  await absent(checkbox(page, 'Social'));
  await activity(page, 'Televisione');
  await activity(page, 'Pubblicitario');
  await showSection(page, 'contact');
  await contact(page);
  await assertReady(page);
  includesAnswer(page, 'Prodotto di prova');
  includesAnswer(page, 'Televisione');
  excludesAnswer(page, 'Web');
  assert.equal(requestTexts(page).filter((value) => value === 'Cliente di prova').length, 1);
  assert.equal(requestTexts(page).filter((value) => value === 'Concept di campagna').length, 1);
  await editSection(page, 'profile');
  await choose(page, 'Privato / Altro');
  await assertReady(page);
  includesAnswer(page, 'Prodotto di prova');
  await editSection(page, 'profile');
  await choose(page, 'Per il mio progetto artistico');
  await assertReady(page);
  excludesAnswer(page, 'Prodotto di prova');
  excludesAnswer(page, 'Televisione');
  includesAnswer(page, 'Instagram, Sito web');
  await button(page, visualAction).click();
  await completedRequest(page);
}));

test('orientation suggests both productions and transfers only compatible answers after confirmation', () => scenario(async (page) => {
  for (const [interest, destination, title] of [
    ['Scrivere e registrare musica', music, 'Dai forma al tuo suono.'],
    ['Realizzare fotografie e video', visual, "Dai un'immagine al tuo suono."]
  ]) {
    await open(page, orientation);
    await choose(page, "Ho un'idea ma non so da dove iniziare");
    await activity(page, interest);
    await field(page, 'idea').fill('Idea trasferibile di prova');
    await field(page, 'materials').fill('https://example.test/materials');
    await showSection(page, 'profile');
    await choose(page, 'Artista solista / interprete');
    await field(page, 'stage-name').fill('Nome artistico di prova');
    await contact(page);
    await showSection(page, 'request');
    await button(page, 'Esplora questo percorso').click();
    await heading(page, 'Vuoi esplorare questo percorso?');
    await button(page, 'Continua la compilazione').click();
    await focusIs(button(page, 'Esplora questo percorso'));
    assert.equal(await field(page, 'idea').inputValue(), 'Idea trasferibile di prova');
    await button(page, 'Esplora questo percorso').click();
    await confirmation(page).getByRole('button', { name: 'Esplora questo percorso' }).click();
    await heading(page, title);
    await page.waitForURL(new URL(destination, base).href);
    assert.equal(await field(page, 'stage-name').inputValue(), 'Nome artistico di prova');
    if (destination === music) {
      await choose(page, 'Per un mio progetto artistico');
      await showSection(page, 'project');
      assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/materials');
      await choose(page, 'Singolo');
      await activity(page, 'Da definire');
      await choose(page, "Ho un'idea musicale da sviluppare");
      assert.equal(await field(page, 'idea').inputValue(), 'Idea trasferibile di prova');
      await showSection(page, 'production');
      assert.equal(await group(page, /^Su quali aspetti vuoi lavorare/).getByRole('checkbox', { checked: true }).count(), 0);
      await activity(page, 'Non so ancora di quali interventi ho bisogno');
    } else {
      await choose(page, 'Per il mio progetto artistico');
      await showSection(page, 'concept');
      assert.equal(await group(page, /^Che cosa vuoi realizzare/).getByRole('checkbox', { checked: true }).count(), 0);
      assert.equal(await firstChecked(page, 'concept-state').count(), 0);
      await group(page, /^Che cosa vuoi realizzare/).getByRole('checkbox', { name: 'Altro / da definire', exact: true }).check();
      await choose(page, 'Vorrei costruire il concept insieme a voi');
      assert.equal(await field(page, 'idea').inputValue(), 'Idea trasferibile di prova');
      await showSection(page, 'production');
      await heading(page, 'La produzione');
      await absent(page.getByRole('heading', { name: 'Location e risorse', exact: true }));
    }
    await showSection(page, 'contact');
    assert.equal(await field(page, 'email').inputValue(), 'referente@example.test');
    await assertReady(page);
    await button(page, destination === music ? musicAction : visualAction).click();
    await completedRequest(page);
  }
}));
