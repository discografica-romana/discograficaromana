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
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await activity(page, 'Scrivere e registrare musica');
  await hasText(page, 'Sviluppare un progetto musicale');
  assert.equal(await button(page, 'Esplora questo percorso').isEnabled(), true);
  await page.getByRole('checkbox', { name: 'Utilizzare uno studio', exact: true }).uncheck();
  await activity(page, 'Produrre e arrangiare brani');
  await page.locator('.contact-suggestion').getByText('Una produzione musicale', { exact: true }).waitFor();
  assert.equal(await button(page, 'Esplora questo percorso').isDisabled(), true);
  await hasText(page, 'Percorso in preparazione.');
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

test('remaining legacy previews and their contextual entry points', () => scenario(async (page) => {
  for (const [id, title] of [
    ['produzione', 'Parliamo della tua produzione'],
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

  for (const url of ['/', '/services']) {
    await open(page, url);
    await page.getByRole('link', { name: 'Raccontaci il tuo progetto', exact: true }).click();
    await heading(page, 'Sviluppa il tuo progetto musicale.');
    assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, project);
  }
  await open(page, '/services');
  await page.locator('a[href^="/services/"]').first().click();
  await noPrototypeMessaging(page);
  await page.getByRole('link', { name: 'Vai ai contatti', exact: true }).click();
  await button(page, 'Invia la richiesta').waitFor();
  await open(page, '/events/ascolti-in-sala');
  await page.getByRole('link', { name: 'Anteprima del contatto per eventi', exact: true }).click();
  await heading(page, 'Proponi un evento o un progetto');
}));

const group = (page, name) => page.getByRole('group', { name });
const inGroup = (page, name, label) => group(page, name).getByRole('radio', { name: label, exact: true });
const next = (page) => button(page, 'Continua').click();
const review = (page) => button(page, 'Rivedi la richiesta').click();
const firstChecked = (page, id) => page.locator('input[name="contact-field-' + id + '"]:checked');

test('residence minimum, keyboard focus, protected exit and clean reset on mobile', () => scenario(async (page) => {
  await open(page, '/residencies');
  await page.getByRole('link', { name: 'Organizza la tua residenza' }).click();
  await heading(page, 'Dai tempo e spazio alla tua musica.');
  await flowLayout(page);
  await focusIs(page.locator('#contact-path-title'));
  await belowHeader(page.locator('#contact-path-title'));
  await absent(page.getByRole('heading', { name: 'Contatti', exact: true }));
  await next(page);
  await focusIs(field(page, 'profile'));
  await choose(page, 'Privato / Altro');
  await choose(page, 'Per me');
  await activity(page, 'Da definire');
  await button(page, returnLabel).press('Enter');
  await heading(page, returnPrompt);
  await button(page, 'Continua la compilazione').click();
  await focusIs(button(page, returnLabel));
  assert.equal(await page.getByRole('checkbox', { name: 'Da definire', exact: true }).isChecked(), true);
  await next(page);
  await activity(page, 'Scrivere nuova musica');
  await choose(page, 'Da definire');
  await field(page, 'idea').fill('Brief Residenza Demo');
  await next(page);
  await choose(page, 'Da definire insieme');
  await choose(page, 'Non ho ancora deciso');
  await next(page);
  await contact(page);
  await review(page);
  await heading(page, 'Riepilogo');
  await hasText(page, 'Brief Residenza Demo');
  await flowLayout(page);
  await button(page, 'Richiedi la tua residenza').click();
  await completedRequest(page);
  await button(page, "Invia un'altra richiesta").click();
  await choice(page, 'residenza').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await firstChecked(page, 'profile').count(), 0);
}, 390));

test('residence logistics, conditional validation, review editing and leaving the draft', () => scenario(async (page) => {
  await open(page, '/contact?richiesta=residenza');
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Gruppo Demo');
  await choose(page, 'Per la mia band o il mio collettivo');
  await field(page, 'participants').fill('2.5');
  await next(page);
  await focusIs(field(page, 'participants'));
  await hasText(page, 'Inserisci un numero intero maggiore di zero.');
  await field(page, 'participants').fill('4');
  await field(page, 'origin').fill('Formello');
  await next(page);
  await activity(page, 'Sviluppare arrangiamenti');
  await activity(page, 'Altro');
  await choose(page, 'Demo');
  await field(page, 'idea').fill('Sviluppo Demo');
  await field(page, 'materials').fill('https://example.test/residenza');
  await next(page);
  await focusIs(field(page, 'other-goal'));
  await field(page, 'other-goal').fill('Obiettivo Demo');
  await next(page);
  await choose(page, 'Ho in mente una durata specifica');
  await field(page, 'working-days').fill('9');
  await choose(page, 'Ho già individuato delle date');
  await field(page, 'date-start').fill('2027-03-10');
  await field(page, 'date-end').fill('2027-03-09');
  await next(page);
  await focusIs(field(page, 'date-end'));
  await hasText(page, 'La data di fine non può precedere quella di inizio.');
  await button(page, 'Indietro').click();
  await heading(page, 'Il progetto artistico');
  await next(page);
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
  await next(page);
  await choose(page, 'Effettuare un sopralluogo a Muziki Factory');
  await contact(page);
  await review(page);
  await hasText(page, 'Logistica Inattiva');
  await button(page, 'Modifica Logistica').click();
  await choose(page, 'No, siamo già organizzati');
  await review(page);
  await heading(page, 'Riepilogo');
  await absent(page.getByText('Logistica Inattiva'));
  await hasText(page, 'Budget complessivo indicativo in euro');
  await hasText(page, 'Effettuare un sopralluogo a Muziki Factory');
  await button(page, 'Modifica Recapiti').click();
  await button(page, 'Indietro').click();
  await next(page);
  await heading(page, 'Come possiamo contattarti?');
  await button(page, returnLabel).click();
  await confirmation(page).getByRole('button', { name: returnLabel }).click();
  await selectorLayout(page);
  await choice(page, 'residenza').click();
  await heading(page, 'Conosciamoci');
  assert.equal(await field(page, 'band-name').inputValue(), 'Gruppo Demo');
  assert.equal(await firstChecked(page, 'residency-for').count(), 0);
}));

test('vinyl minimum with undecided format and no inferred artist', () => scenario(async (page) => {
  await open(page, '/services/vinile');
  await page.getByRole('link', { name: 'Configura il tuo vinile' }).click();
  await heading(page, 'Dai una forma fisica alla tua musica.');
  await choose(page, 'Privato / Altro');
  await choose(page, 'No, è il mio primo vinile');
  await next(page);
  await inGroup(page, /^Che tipo di pubblicazione/, 'Da definire').click();
  await choose(page, 'Ho bisogno di una valutazione tecnica');
  await next(page);
  await focusIs(field(page, 'release-artist'));
  await field(page, 'release-artist').fill('Artista Demo');
  await next(page);
  await choose(page, 'Non so ancora quale formato scegliere');
  await choose(page, 'Altro / da definire');
  await choose(page, 'Ho bisogno di un consiglio sulla tiratura');
  await next(page);
  await contact(page);
  await review(page);
  await hasText(page, 'Non so ancora quale formato scegliere');
  await absent(page.getByText('Colore e finitura', { exact: true }));
  await button(page, 'Richiedi un preventivo').click();
  await completedRequest(page);
}));

test('vinyl visual preferences, custom run, side durations, packaging, artwork and independent dates', () => scenario(async (page) => {
  await open(page, '/contact?richiesta=vinile');
  await choose(page, 'Band o collettivo');
  await field(page, 'band-name').fill('Vinile Demo');
  await choose(page, 'Sì, conosco già il processo');
  await next(page);
  await absent(field(page, 'release-artist'));
  await choose(page, 'Album');
  await choose(page, 'Ho già i master preparati per il vinile');
  await inGroup(page, /^Hai già una suddivisione/, 'Sì').click();
  await field(page, 'side-description').fill('Vecchia suddivisione');
  await next(page);
  const format = inGroup(page, /^Formato/, '7"');
  await format.focus();
  await format.press('Space');
  await format.press('ArrowRight');
  assert.equal(await firstChecked(page, 'format').inputValue(), '10');
  await choose(page, 'Doppio vinile');
  await choose(page, 'Altra');
  await field(page, 'custom-pressing').fill('0');
  await next(page);
  await focusIs(field(page, 'custom-pressing'));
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
  await button(page, 'Indietro').click();
  await absent(field(page, 'side-description'));
  await field(page, 'side-a-minutes').fill('12');
  await field(page, 'side-c-seconds').fill('60');
  await next(page);
  await focusIs(field(page, 'side-c-seconds'));
  await field(page, 'side-c-seconds').fill('45');
  await next(page);
  await next(page);
  await inGroup(page, /^Hai una data di uscita/, 'Sì').click();
  await field(page, 'release-date').fill('2027-04-04');
  await field(page, 'delivery-date').fill('2027-03-28');
  await contact(page);
  await review(page);
  await hasText(page, '04/04/2027');
  await hasText(page, '28/03/2027');
  await hasText(page, 'Secondi · Lato C');
  await hasText(page, 'Confezione Demo');
  await absent(page.getByText('Adattamento Demo'));
  assert.equal(await page.locator('.vinyl-preview .special').count(), 2);
  await button(page, 'Modifica Configurazione del disco').click();
  await choose(page, 'Disco singolo');
  await review(page);
  await heading(page, 'Riepilogo');
  await absent(page.getByText('Secondi · Lato C'));
  await hasText(page, 'Minuti · Lato A');
  assert.equal(await page.locator('.vinyl-preview .special').count(), 1);
  await button(page, 'Richiedi un preventivo').click();
  await completedRequest(page);
}, 390));

test('studio booking preferences, validation and branch changes from review', () => scenario(async (page) => {
  await open(page, '/studios');
  await page.getByRole('link', { name: 'Richiedi uno studio' }).click();
  await heading(page, 'Uno spazio per le tue idee.');
  assert.equal(await firstChecked(page, 'studio-purpose').inputValue(), 'use');
  await button(page, returnLabel).click();
  await selectorLayout(page);
  assert.equal(new URL(page.url()).search, '');
  await choice(page, 'studi').click();
  await next(page);
  await focusIs(field(page, 'studio-purpose'));
  await choose(page, 'Utilizzare uno studio');
  await next(page);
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
  await next(page);
  await focusIs(field(page, 'session-end'));
  await field(page, 'session-end').fill('2027-01-17');
  await choose(page, 'Sì, ho un budget indicativo.');
  await field(page, 'budget-amount').fill('100');
  await next(page);
  await choose(page, 'Privato / Altro');
  await contact(page);
  await field(page, 'additional-info').fill('Nota condivisa');
  await review(page);
  await button(page, 'Richiedi disponibilità').waitFor();
  await hasText(page, 'Microfono Demo');
  await button(page, 'Modifica Esigenza').click();
  await choose(page, 'Visitare Muziki Factory');
  await review(page);
  await button(page, 'Richiedi un sopralluogo').waitFor();
  await absent(page.getByText('Microfono Demo'));
  await absent(page.getByRole('heading', { name: 'Budget', exact: true }));
  await hasText(page, 'Nota condivisa');
  await button(page, 'Modifica Esigenza').click();
  await choose(page, 'Utilizzare uno studio');
  await review(page);
  await hasText(page, 'Microfono Demo');
  await button(page, 'Richiedi disponibilità').click();
  await completedRequest(page);
}));

test('visit, gear and general information with their own fields and actions', () => scenario(async (page) => {
  await open(page, '/studios');
  await page.getByRole('link', { name: 'Organizza una visita' }).click();
  await heading(page, 'La tua esigenza');
  assert.equal(await firstChecked(page, 'studio-purpose').inputValue(), 'visit');
  await next(page);
  await heading(page, 'Vieni a conoscerci.');
  await activity(page, 'La strumentazione');
  await field(page, 'visit-participants').fill('2');
  await choose(page, 'Ho in mente una data');
  await next(page);
  await focusIs(field(page, 'visit-date'));
  await field(page, 'visit-date').fill('2027-02-19');
  await field(page, 'additional-info').fill('Nota sulla visita');
  await absent(field(page, 'budget'));
  await next(page);
  await absent(field(page, 'additional-info'));
  await choose(page, 'Privato / Altro');
  await contact(page);
  await review(page);
  await hasText(page, '19/02/2027');
  assert.equal(await page.getByText('Nota sulla visita', { exact: true }).count(), 1);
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
    await next(page);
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
    await next(page);
    await choose(page, 'Privato / Altro');
    assert.equal(await field(page, 'email').inputValue(), '');
    await contact(page);
    await review(page);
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
    await next(page);
    await choose(page, 'Band o collettivo');
    await field(page, 'band-name').fill('Band Fase Due');
    await contact(page, 'Referente Fase Due');
    await field(page, 'additional-info').fill('Nota Fase Due');
    await button(page, 'Indietro').click();
    await button(page, 'Esplora questo percorso').click();
    await button(page, 'Continua la compilazione').click();
    await focusIs(button(page, 'Esplora questo percorso'));
    await button(page, 'Esplora questo percorso').click();
    await confirmation(page).getByRole('button', { name: 'Esplora questo percorso' }).click();
    await heading(page, title);
    assert.equal(new URL(page.url()).search, '?richiesta=' + destination);
    if (destination === 'vinile') {
      assert.equal(await field(page, 'band-name').inputValue(), 'Band Fase Due');
      await next(page);
      assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/fase-due');
      await absent(field(page, 'idea'));
      assert.equal(await firstChecked(page, 'release-type').count(), 0);
      await choose(page, 'EP');
      await choose(page, 'Ho completato il mix');
      await next(page);
      assert.equal(await firstChecked(page, 'pressing').count(), 0);
      await choose(page, '12"');
      await choose(page, 'Disco singolo');
      await choose(page, '200');
      await next(page);
    } else {
      assert.equal(await firstChecked(page, 'studio-purpose').count(), 0);
      await choose(page, 'Ricevere informazioni');
      await next(page);
      assert.equal(await field(page, 'idea').inputValue(), 'Idea Fase Due');
      assert.equal(await field(page, 'materials').inputValue(), 'https://example.test/fase-due');
      assert.equal(await field(page, 'studio-information').inputValue(), '');
      await field(page, 'studio-information').fill('Domanda Fase Due');
      await next(page);
      assert.equal(await field(page, 'band-name').inputValue(), 'Band Fase Due');
    }
    assert.equal(await field(page, 'name').inputValue(), 'Referente Fase Due');
    assert.equal(await field(page, 'additional-info').inputValue(), 'Nota Fase Due');
    await review(page);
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
  await next(page);
  await field(page, 'studio-information').fill('Risposta da cancellare');
  await next(page);
  await choose(page, 'Privato / Altro');
  await contact(page);
  await review(page);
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
  await next(page);
  assert.equal(await field(page, 'studio-information').inputValue(), '');

  await open(page, '/contact?richiesta=sconosciuta&esigenza=visit');
  await selectorLayout(page);
}));
