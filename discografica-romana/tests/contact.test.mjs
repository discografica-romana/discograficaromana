import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = process.env.CONTACT_TEST_URL ?? 'http://127.0.0.1:4178';
const project = '/contact?richiesta=progetto-musicale';
const orientation = '/contact?richiesta=orientamento';

let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.CONTACT_TEST_CHANNEL }); });
after(async () => { await browser?.close(); });

async function scenario(run, width = 1440) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

const open = (page, path = '/contact') => page.goto(new URL(path, base).href);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor();
const field = (page, id) => page.locator('#contact-field-' + id);
const choose = (page, label) => page.getByRole('radio', { name: label, exact: true }).click();
const activity = (page, label) => page.getByRole('checkbox', { name: label, exact: true }).check();
const selectorHeading = 'Che cosa vuoi realizzare?';
const returnLabel = 'Torna alle esigenze';
const returnPrompt = 'Vuoi tornare alla scelta delle esigenze?';
const choice = (page, id) => page.locator('#contact-choice-' + id);
const confirmation = (page) => page.locator('.contact-confirmation');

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
  await page.getByText(value, { exact: true }).first().waitFor();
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

test('project validation, conditional fields, review editing, simulation and no data traffic', () => scenario(async (page) => {
  await open(page, project);
  await heading(page, 'Sviluppa il tuo progetto musicale.');
  await flowLayout(page);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  const initialStorage = await page.context().storageState({ indexedDB: true });
  const initialSessionStorage = await page.evaluate(() => ({ ...sessionStorage }));
  await noPrototypeMessaging(page);

  await button(page, 'Continua').click();
  await hasText(page, "Seleziona un'opzione.");
  await focusIs(field(page, 'profile'));
  await choose(page, 'Band o collettivo');
  await button(page, 'Continua').click();
  await hasText(page, 'Compila questo campo.');
  await focusIs(field(page, 'band-name'));
  await field(page, 'band-name').fill('Band Demo');
  await choose(page, 'Artista solista / interprete');
  await absent(field(page, 'band-name'));
  await field(page, 'stage-name').fill('Nome Demo');
  await button(page, 'Continua').click();
  await heading(page, 'Raccontaci il progetto');
  await noPrototypeMessaging(page);

  await choose(page, 'Altro');
  await choose(page, 'Ho già delle demo');
  await field(page, 'idea').fill('   ');
  await button(page, 'Continua').click();
  await focusIs(field(page, 'other-project-type'));
  await hasText(page, "Seleziona almeno un'opzione.");
  await field(page, 'other-project-type').fill('Tipologia Demo');
  await choose(page, 'Ancora da definire');
  await activity(page, 'Mix e mastering');
  await activity(page, 'Ho bisogno di orientamento');
  await field(page, 'idea').fill('   ');
  await field(page, 'materials').fill('ftp://example.test');
  await button(page, 'Indietro').click();
  await hasText(page, 'Passaggio 1 di 4');
  await focusIs(page.locator('#contact-step-title'));
  await belowHeader(page.locator('#contact-step-title'));
  await button(page, 'Continua').click();
  assert.equal(await field(page, 'materials').inputValue(), 'ftp://example.test');
  await button(page, 'Continua').click();
  await focusIs(field(page, 'idea'));
  await hasText(page, 'Inserisci un link valido, comprensivo di https:// o http://.');
  await field(page, 'idea').fill('Idea Demo');
  await field(page, 'materials').fill('https://example.test/musica');
  await choose(page, 'Sì, ho una data indicativa.');
  await choose(page, 'Sì, ho un budget indicativo.');
  await field(page, 'budget-amount').fill('0');
  await button(page, 'Continua').click();
  await focusIs(field(page, 'desired-date'));
  await hasText(page, 'Inserisci un importo maggiore di zero.');
  await field(page, 'desired-date').fill('2027-04-04');
  await field(page, 'budget-amount').fill('250.5');
  await choose(page, 'Ho un periodo indicativo, ma sono flessibile.');
  await field(page, 'desired-period').fill('primavera 2027');
  await choose(page, 'Non ancora.');
  await choose(page, 'Ho bisogno di capire i costi.');
  await absent(field(page, 'budget-amount'));
  await absent(field(page, 'desired-date'));
  await absent(field(page, 'desired-period'));
  await button(page, 'Indietro').click();
  assert.equal(await field(page, 'stage-name').inputValue(), 'Nome Demo');
  await button(page, 'Continua').click();
  assert.equal(await field(page, 'idea').inputValue(), 'Idea Demo');
  await button(page, 'Continua').click();
  await heading(page, 'Come possiamo contattarti?');
  await noPrototypeMessaging(page);
  await field(page, 'email').fill('demo');
  await button(page, 'Indietro').click();
  await heading(page, 'Raccontaci il progetto');
  await hasText(page, 'Passaggio 2 di 4');
  await focusIs(page.locator('#contact-step-title'));
  await button(page, 'Continua').click();
  assert.equal(await field(page, 'email').inputValue(), 'demo');
  await button(page, 'Rivedi la richiesta').click();
  await focusIs(field(page, 'name'));
  await hasText(page, 'Inserisci un indirizzo email valido.');
  await contact(page);
  await field(page, 'phone').fill('0000000');
  await button(page, 'Rivedi la richiesta').click();
  await heading(page, 'Rivedi la tua richiesta');
  await noPrototypeMessaging(page);
  const summary = page.locator('.contact-summary');
  assert.deepEqual(await summary.locator('h4').allTextContents(), ['Profilo', 'Progetto', 'Attività richieste', 'Tempistiche e budget', 'Recapiti']);
  const summaryText = (await summary.allTextContents()).join(' ');
  for (const value of ['Ancora da definire', 'Non ancora.', 'Nome Demo', 'Mix e mastering, Ho bisogno di orientamento', 'Ho bisogno di capire i costi.']) {
    assert.ok(summaryText.includes(value), value);
  }
  for (const value of ['Band Demo', 'Tipologia Demo', '04/04/2027', 'primavera 2027', '250', 'Budget indicativo in euro']) {
    assert.ok(!summaryText.includes(value), value);
  }
  await button(page, 'Indietro').click();
  await heading(page, 'Come possiamo contattarti?');
  await hasText(page, 'Passaggio 3 di 4');
  await focusIs(page.locator('#contact-step-title'));
  await button(page, 'Rivedi la richiesta').click();
  await button(page, 'Modifica Recapiti').click();
  await field(page, 'email').fill('demo');
  await button(page, 'Indietro').click();
  await heading(page, 'Raccontaci il progetto');
  await button(page, 'Continua').click();
  await heading(page, 'Come possiamo contattarti?');
  assert.equal(await field(page, 'email').inputValue(), 'demo');
  await field(page, 'email').fill('referente@example.test');
  await button(page, 'Rivedi la richiesta').click();
  await button(page, 'Modifica Attività richieste').click();
  await heading(page, 'Raccontaci il progetto');
  await field(page, 'idea').fill('');
  await button(page, 'Rivedi la richiesta').click();
  await focusIs(field(page, 'idea'));
  await field(page, 'idea').fill('Idea aggiornata');
  await choose(page, 'Sì, ho una data indicativa.');
  await choose(page, 'Sì, ho un budget indicativo.');
  assert.equal(await field(page, 'desired-date').inputValue(), '2027-04-04');
  assert.equal(await field(page, 'budget-amount').inputValue(), '250.5');
  await button(page, 'Rivedi la richiesta').click();
  await hasText(page, 'Idea aggiornata');
  await hasText(page, '04/04/2027');
  await hasText(page, '250,5 €');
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
  assert.equal(await button(page, 'Esplora questo percorso').isDisabled(), true);
  await hasText(page, 'Percorso in preparazione.');
  await activity(page, 'Scrivere e registrare musica');
  await hasText(page, 'Sviluppare un progetto musicale');
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await page.getByRole('checkbox', { name: 'Utilizzare uno studio', exact: true }).uncheck();
  await activity(page, 'Produrre e arrangiare brani');
  await page.locator('.contact-suggestion').getByText('Una produzione musicale', { exact: true }).waitFor();
  await field(page, 'idea').fill('Orientamento Demo');
  await button(page, 'Continua con la tua richiesta').click();
  await focusIs(button(page, 'Continua'));
  await absent(page.getByRole('heading', { name: 'Potrebbe interessarti' }));
  await choose(page, 'Vorrei conoscere meglio il collettivo');
  await page.getByLabel(/^Che cosa vorresti conoscere della nostra realtà\?/).waitFor();
  await absent(field(page, 'interests'));
  await absent(page.getByRole('heading', { name: 'Potrebbe interessarti' }));
  await choose(page, "Ho un'altra richiesta");
  await page.getByLabel(/^Come possiamo aiutarti\?/).waitFor();
  await button(page, 'Continua').click();
  await heading(page, 'Conosciamoci');
  await noPrototypeMessaging(page);
  assert.equal(await page.locator('input[name="contact-field-profile"]:checked').count(), 0);
  await absent(field(page, 'budget'));
  await absent(field(page, 'deadline'));
  await contact(page);
  await button(page, 'Rivedi il messaggio').click();
  await heading(page, 'Rivedi il tuo messaggio');
  await noPrototypeMessaging(page);
  assert.deepEqual(await page.locator('.contact-summary h4').allTextContents(), [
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
  await button(page, 'Continua').click();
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
  await button(page, 'Continua').click();
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Band da escludere');
  await choose(page, 'Producer o sound engineer');
  await field(page, 'professional-name').fill('Producer Demo');
  await contact(page, 'Nome Trasferito');
  await field(page, 'phone').fill('00012345');
  await field(page, 'additional-info').fill('Informazioni demo');
  await choose(page, 'Non ho preferenze.');
  await button(page, 'Indietro').click();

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
  await button(page, 'Continua').click();
  assert.equal(await field(page, 'idea').inputValue(), 'Idea Trasferita');
  assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/demo');
  assert.equal(await page.locator('.contact-panel input:checked').count(), 0);
  await choose(page, 'EP');
  await choose(page, 'Ho già delle demo');
  await activity(page, 'Mix e mastering');
  await button(page, 'Continua').click();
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
  await button(page, 'Continua').click();
  await heading(page, 'Raccontaci il progetto');
  await button(page, returnLabel).click();
  await heading(page, returnPrompt);
  await hasText(page, 'Le informazioni specifiche di questo percorso potrebbero andare perse.');
  await focusIs(page.locator('#contact-confirm'));
  await page.keyboard.press('Tab');
  await focusIs(button(page, 'Continua la compilazione'));
  await page.keyboard.press('Enter');
  await hasText(page, 'Passaggio 2 di 4');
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
  await button(page, 'Continua').click();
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
  await heading(page, 'Vuoi uscire da questo percorso?');
  await button(page, 'Continua la compilazione').click();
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
  await heading(page, 'Vuoi uscire da questo percorso?');
  await button(page, 'Esci dal percorso').click();
  await heading(page, 'Produzioni');
}));

test('legacy previews, studios fallback and existing contextual entry points', () => scenario(async (page) => {
  for (const [id, title] of [
    ['residenza', 'Racconta la tua idea di residenza'],
    ['produzione', 'Parliamo della tua produzione'],
    ['vinile', 'Prepara una richiesta per il vinile'],
    ['audiovisivo', 'Immagina il tuo progetto audiovisivo'],
    ['uscita', 'Organizza la tua uscita'],
    ['evento', 'Proponi un evento o un progetto'],
    ['altro', 'Presenta la tua proposta']
  ]) {
    await open(page, '/contact?richiesta=' + id);
    await heading(page, title);
    await flowLayout(page);
    await noPrototypeMessaging(page);
    await button(page, 'Invia la richiesta').click();
    await completedRequest(page);
  }
  await button(page, "Invia un'altra richiesta").click();
  await choice(page, 'collaborazione').click();
  await page.locator('.dr-request input').first().fill('Esempio');
  await button(page, returnLabel).click();
  await heading(page, returnPrompt);
  await button(page, 'Continua la compilazione').click();
  assert.equal(await page.locator('.dr-request input').first().inputValue(), 'Esempio');
  await button(page, returnLabel).click();
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await focusIs(choice(page, 'collaborazione'));
  await choice(page, 'studi').click();
  await hasText(page, 'Questo percorso è in fase di preparazione. Puoi utilizzare il form di orientamento.');
  await page.getByRole('link', { name: 'Vai a Orientamento' }).click();
  await heading(page, 'Non devi avere già tutte le risposte.');

  for (const url of ['/', '/services']) {
    await open(page, url);
    await page.getByRole('link', { name: 'Raccontaci il tuo progetto', exact: true }).click();
    await heading(page, 'Sviluppa il tuo progetto musicale.');
    assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, project);
  }
  await open(page, '/residencies');
  await noPrototypeMessaging(page);
  await page.getByRole('link', { name: 'Vai ai contatti', exact: true }).click();
  await heading(page, 'Racconta la tua idea di residenza');
  await open(page, '/services');
  await page.locator('a[href^="/services/"]').first().click();
  await noPrototypeMessaging(page);
  await page.getByRole('link', { name: 'Vai ai contatti', exact: true }).click();
  await button(page, 'Invia la richiesta').waitFor();
  await open(page, '/events/ascolti-in-sala');
  await page.getByRole('link', { name: 'Anteprima del contatto per eventi', exact: true }).click();
  await heading(page, 'Proponi un evento o un progetto');
}));

test('completion replaces the form history entry and leaves no editable draft', () => scenario(async (page) => {
  await open(page);
  await choice(page, 'residenza').click();
  const input = page.locator('.dr-request input').first();
  await input.fill('Risposta da cancellare');
  await button(page, 'Invia la richiesta').click();
  await completedRequest(page);

  await travel(page, 'back');
  await selectorLayout(page);
  await travel(page, 'forward');
  await selectorLayout(page);
  await absent(confirmation(page));
  assert.equal(page.url(), new URL('/contact', base).href);
  await choice(page, 'residenza').click();
  assert.equal(await input.inputValue(), '');

  await open(page, '/residencies');
  await noPrototypeMessaging(page);
  await input.fill('Richiesta dalla pagina Residenze');
  await button(page, 'Invia la richiesta').click();
  await heading(page, 'Richiesta inviata.');
  await absent(input);
  await button(page, "Invia un'altra richiesta").click();
  await selectorLayout(page);
}));
