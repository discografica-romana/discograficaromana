import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const base = new URL(process.env.CONTACT_TEST_URL ?? 'http://127.0.0.1:4178');
const screens = process.env.CONTACT_SCREENSHOTS;
const widths = [1440, 1024, 768, 390];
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
const link = (page, name) => page.getByRole('link', { name, exact: true });
const field = (page, id) => page.locator('#contact-field-public-' + id);
const module = (page, id) => page.locator('#public-module-' + id);
const section = (page, id) => page.locator('#contact-section-' + id);
const open = (page, path = '/contact') => page.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
const stage = (page, id) => page.locator('input[name="contact-field-public-project-phase"][value="' + id + '"]');
const selected = (page) => page.locator('input[id^=public-module-]:checked').evaluateAll((choices) => choices.map(({ value }) => value));
const completion = (page) => page.getByRole('heading', { name: 'Compilazione completata.' });
const advanceAssessment = (page) => button(page, 'Continua').click();
const advanceActivities = (page) => button(page, 'Prosegui ai recapiti').click();

async function screenshot(page, file, fullPage = false) {
  if (!screens) return;
  await mkdir(screens, { recursive: true });
  await page.screenshot({ path: join(screens, file), animations: 'disabled', fullPage });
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

  const issues = await page.locator('.contact-flow > .contact-panel:visible').evaluate((panel) => {
    const box = panel.getBoundingClientRect();
    const css = getComputedStyle(panel);
    const leftPadding = parseFloat(css.paddingLeft);
    const rightPadding = parseFloat(css.paddingRight);
    const left = box.left + parseFloat(css.borderLeftWidth) + leftPadding;
    const right = box.right - parseFloat(css.borderRightWidth) - rightPadding;
    const aligned = [
      ':scope > h2:not(.sr-only)', '.public-form', '.contact-section-toggle', '.contact-choices', '.contact-choice'
    ].join(', ');
    const spans = [
      '.contact-options', '.contact-category', '.public-module', '.public-review',
      '.contact-field :is(input:not([type="radio"], [type="checkbox"]), textarea)'
    ].join(', ');
    const issues = leftPadding === rightPadding ? [] : ['asymmetric panel padding'];
    for (const element of panel.querySelectorAll(aligned + ', ' + spans)) {
      if (!element.getClientRects().length) continue;
      const bounds = element.getBoundingClientRect();
      if (Math.abs(bounds.right - right) > 1 ||
          ((element.matches(aligned) || element.matches('h2')) && Math.abs(bounds.left - left) > 1)) {
        issues.push(element.id || element.className || element.tagName);
      }
    }
    return issues;
  });
  assert.deepEqual(issues, [], page.url());
}

async function checkNavigationActions(page) {
  const change = button(page, 'Cambia tipologia di richiesta');
  const back = link(page, 'Torna al progetto musicale');
  const metrics = await page.locator('.public-navigation > :is(a, button)').evaluateAll((actions) => actions.map((action) => {
    const box = action.getBoundingClientRect();
    const css = getComputedStyle(action);
    const range = document.createRange();
    range.selectNodeContents(action);
    return {
      top: box.top, bottom: box.bottom, height: box.height,
      textTop: range.getBoundingClientRect().top,
      style: [css.fontFamily, css.fontSize, css.fontWeight, css.lineHeight, css.padding, css.margin]
    };
  }));
  assert.equal(metrics.length, 2);
  const [first, second] = metrics;
  assert.deepEqual(first.style, second.style);
  assert.ok(first.height >= 44 && Math.abs(first.height - second.height) < 1);
  if (Math.abs(first.top - second.top) < 1) {
    assert.ok(Math.abs(first.textTop - second.textTop) < 1);
  } else {
    assert.ok(second.top >= first.bottom);
  }
  await change.focus();
  await page.keyboard.press('Tab');
  await back.and(page.locator(':focus-visible')).waitFor();
  const getOutline = (element) => getComputedStyle(element).outline;
  const linkOutline = await back.evaluate(getOutline);
  await page.keyboard.press('Shift+Tab');
  await change.and(page.locator(':focus-visible')).waitFor();
  assert.equal(await change.evaluate(getOutline), linkOutline);
  await change.hover();
  const linkColor = await change.evaluate((element) => getComputedStyle(element).color);
  await back.hover();
  assert.equal(await back.evaluate((element) => getComputedStyle(element).color), linkColor);
}

async function checkSectionFocus(page, id) {
  const heading = section(page, id);
  await heading.and(page.locator(':focus')).waitFor();
  assert.ok(await heading.evaluate((target) =>
    target.getBoundingClientRect().top >= document.querySelector('.dr-header').getBoundingClientRect().bottom - 1));
}

async function checkAssessmentGrid(page, columns) {
  const groups = await page.locator('.contact-phase-group .contact-options').evaluateAll((grids) => grids.map((grid) => {
    const cells = [...grid.querySelectorAll('label')].map((cell) => cell.getBoundingClientRect());
    return {
      columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      sameWidth: cells.every(({ width }) => Math.abs(width - cells[0].width) < 1),
      sameHeight: cells.every(({ height }) => height >= 44 && Math.abs(height - cells[0].height) < 1)
    };
  }));
  assert.deepEqual(groups, Array.from({ length: 4 }, () => ({ columns, sameWidth: true, sameHeight: true })));
}

for (const width of widths) {
  test('assessment, optional modules, completion and privacy at ' + width, () => scenario(width, async (page) => {
    const traffic = [];
    page.on('request', (request) => traffic.push([request.url(), request.method(), request.postData()]));
    await open(page);
    const group = page.getByRole('group', { name: /A che punto si trova il tuo progetto musicale/ }).first();
    await group.waitFor();
    assert.equal(await page.getByRole('region', { name: 'Parliamone' }).count(), 1);
    assert.equal(await page.locator('#contact-path-title.sr-only').count(), 1);
    assert.equal(await group.locator('legend .contact-required').count(), 0);
    for (const id of ['possibilities', 'contact']) assert.equal(await section(page, id).getAttribute('aria-expanded'), 'false');
    assert.deepEqual(await group.getByRole('radio').evaluateAll((items) => items.map(({ value }) => value)), [...phases, 'direct-contact']);
    assert.equal(await group.getByRole('radio', { checked: true }).count(), 0);
    const alternative = group.getByRole('button', { name: 'La mia richiesta non riguarda un progetto musicale' });
    assert.equal(await alternative.evaluate((shortcut) => {
      const firstAnswer = shortcut.closest('fieldset').querySelector('input[type="radio"]');
      return Boolean(shortcut.compareDocumentPosition(firstAnswer) & Node.DOCUMENT_POSITION_FOLLOWING);
    }), true);
    for (const name of ['Sviluppo', 'Produzione', 'Finalizzazione e uscita', 'Altre situazioni']) {
      assert.equal(await group.getByRole('group', { name, exact: true }).count(), 1);
    }
    const otherSituations = group.getByRole('group', { name: 'Altre situazioni', exact: true });
    assert.deepEqual(await otherSituations.getByRole('radio').evaluateAll((items) => items.map(({ value }) => value)), [
      'varied', 'unknown', 'direct-contact'
    ]);
    await checkLayout(page);
    await checkAssessmentGrid(page, width >= 1024 ? 3 : width === 768 ? 2 : 1);
    await screenshot(page, 'contatti-' + width + '.png');
    await stage(page, 'idea').focus();
    const beforePhase = await page.evaluate(() => scrollY);
    await page.keyboard.press('Space');
    assert.equal(await stage(page, 'idea').isChecked(), true);
    assert.equal(await stage(page, 'idea').and(page.locator(':focus')).count(), 1);
    assert.equal(await page.evaluate(() => scrollY), beforePhase);
    assert.equal(await section(page, 'project').getAttribute('aria-expanded'), 'true');
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    for (const id of phases) await stage(page, id).check();
    await stage(page, 'mastered').check();
    await advanceAssessment(page);
    await checkSectionFocus(page, 'possibilities');
    assert.equal(await section(page, 'project').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#contact-section-project-summary').textContent(), 'Ho già i master definitivi');
    const visible = await page.locator('input[id^=public-module-]:visible').evaluateAll((nodes) => nodes.map(({ value }) => value));
    assert.deepEqual(visible, ['vinyl', 'distribution', 'design', 'photo', 'video', 'promotion', 'live']);
    assert.deepEqual(await selected(page), []);
    await screenshot(page, 'possibilita-master-' + width + '.png');
    await section(page, 'project').evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
    await screenshot(page, 'autovalutazione-richiusa-' + width + '.png');

    await module(page, 'vinyl').scrollIntoViewIfNeeded();
    await module(page, 'vinyl').focus();
    const vinyl = await module(page, 'vinyl').boundingBox();
    const distribution = await module(page, 'distribution').boundingBox();
    const beforeModule = await page.evaluate(() => scrollY);
    await screenshot(page, 'attivita-prima-' + width + '.png');
    await module(page, 'vinyl').click();
    assert.equal(await module(page, 'vinyl').isChecked(), true);
    assert.equal(await module(page, 'vinyl').and(page.locator(':focus')).count(), 1);
    assert.deepEqual(await module(page, 'vinyl').boundingBox(), vinyl);
    assert.deepEqual(await module(page, 'distribution').boundingBox(), distribution);
    assert.equal(await page.evaluate(() => scrollY), beforeModule);
    await screenshot(page, 'attivita-dopo-' + width + '.png');

    await page.getByText('Esplora altre attività', { exact: true }).click();
    await module(page, 'mix').check();
    await module(page, 'mix').and(page.locator(':focus')).waitFor();
    await module(page, 'design').check();
    await module(page, 'video').check();
    await module(page, 'distribution').check();
    await screenshot(page, 'attivita-multiple-' + width + '.png');
    await module(page, 'vinyl').uncheck();
    await page.getByRole('checkbox', { name: 'Live session', exact: true }).check();
    const headings = page.locator('.public-module h4');
    assert.deepEqual(await headings.allTextContents(), ['Grafica e identità visiva', 'Video e live session', 'Pubblicazione e distribuzione']);
    await checkLayout(page);
    await headings.first().evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
    await screenshot(page, 'approfondimenti-' + width + '.png');
    if (width === 390) await screenshot(page, 'approfondimenti-pagina-390.png', true);
    await advanceActivities(page);
    await checkSectionFocus(page, 'contact');
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    assert.match(await page.locator('#contact-section-possibilities-summary').textContent(), /Editing e mix · Grafica e identità visiva · \+2/);
    await contacts(page);
    await page.getByText('Aggiungi informazioni', { exact: false }).click();
    await field(page, 'project-references').fill('Riferimento di collaudo');
    await section(page, 'project').click();
    const direct = stage(page, 'direct-contact');
    await direct.focus();
    const beforeDirect = await page.evaluate(() => scrollY);
    await page.keyboard.press('Space');
    assert.equal(await direct.isChecked(), true);
    assert.equal(await direct.and(page.locator(':focus')).count(), 1);
    assert.equal(await page.evaluate(() => scrollY), beforeDirect);
    assert.equal(await section(page, 'project').getAttribute('aria-expanded'), 'true');
    await button(page, 'Vai ai recapiti').click();
    await checkSectionFocus(page, 'contact');
    assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
    assert.equal(await field(page, 'project-references').inputValue(), 'Riferimento di collaudo');
    assert.equal(await section(page, 'project').getAttribute('aria-expanded'), 'false');
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    assert.equal(await stage(page, 'mastered').isChecked(), false);
    assert.equal(await page.locator('#contact-section-project-summary').textContent(), 'Preferisco parlarne direttamente');
    await page.getByText('Rivedi le risposte', { exact: true }).click();
    assert.doesNotMatch(await page.locator('.public-review').allTextContents().then((items) => items.join(' ')), /master definitivi|Preferisco parlarne direttamente/);
    assert.match(await page.locator('.public-review').allTextContents().then((items) => items.join(' ')), /Live session/);
    await page.getByText('Rivedi le risposte', { exact: true }).click();
    await section(page, 'project').click();
    await stage(page, 'writing').check();
    await advanceAssessment(page);
    assert.deepEqual(await selected(page), ['mix', 'design', 'video', 'distribution']);
    await page.getByText('Esplora altre attività', { exact: true }).click();
    assert.equal(await module(page, 'video').isVisible(), false);
    await button(page, 'Modifica Video e live session').click();
    await module(page, 'video').and(page.locator(':focus')).waitFor();
    await module(page, 'video').uncheck();
    assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).count(), 0);
    await module(page, 'video').check();
    assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).isChecked(), true);
    await contacts(page);
    await page.getByText('Rivedi le risposte', { exact: true }).click();
    assert.match(await page.locator('.public-review').nth(1).innerText(), /Editing e mix[\s\S]*Live session/);
    await checkLayout(page);
    await button(page, 'Richiedi un primo confronto').click();
    await completion(page).and(page.locator(':focus')).waitFor();
    assert.equal(await page.getByText('La richiesta non è stata inviata.', { exact: true }).count(), 1);
    await button(page, 'Compila una nuova richiesta').click();
    await stage(page, 'direct-contact').check();
    assert.equal(await section(page, 'contact').getAttribute('aria-expanded'), 'false');
    await screenshot(page, 'scelta-diretta-' + width + '.png');
    await button(page, 'Vai ai recapiti').click();
    await section(page, 'contact').and(page.locator(':focus')).waitFor();
    assert.deepEqual(await selected(page), []);
    assert.equal(await stage(page, 'idea').isVisible(), false);
    assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#contact-section-project-status').textContent().then((text) => text.trim()), 'Saltata');
    assert.equal(await page.locator('#contact-section-possibilities-status').textContent().then((text) => text.trim()), 'Saltata');
    const essential = page.locator('#contact-section-contact-body');
    assert.deepEqual(await essential.locator(':scope > .contact-field input').evaluateAll((fields) => fields.map(({ id }) => id)), [
      'contact-field-public-contact-name', 'contact-field-public-contact-email', 'contact-field-public-contact-phone'
    ]);
    assert.equal(await essential.locator(':scope > details').textContent().then((text) => text.includes('Aggiungi informazioni')), true);
    await screenshot(page, 'recapiti-diretti-' + width + '.png');
    if (screens) {
      await section(page, 'project').evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
      await screenshot(page, 'sintesi-diretta-' + width + '.png');
    }
    await section(page, 'project').click();
    await stage(page, 'idea').waitFor();
    await section(page, 'possibilities').click();
    await page.getByText('Esplora altre attività', { exact: true }).waitFor();
    await section(page, 'possibilities').click();
    await field(page, 'contact-email').waitFor();
    assert.equal(await field(page, 'contact-email').inputValue(), '');
    await contacts(page);
    assert.equal(await page.getByText('Rivedi le risposte', { exact: true }).count(), 0);
    await button(page, 'Richiedi un primo confronto').click();
    await completion(page).waitFor();
    await button(page, 'Compila una nuova richiesta').click();
    await section(page, 'contact').click();
    assert.equal(await group.getByRole('radio', { checked: true }).count(), 0);
    assert.equal(await section(page, 'contact').locator('svg').count(), 1);
    await contacts(page);
    assert.equal(await page.getByText('Rivedi le risposte', { exact: true }).count(), 0);
    await screenshot(page, 'recapiti-manuali-' + width + '.png');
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
      if (kind === 'assessment') {
        assert.equal(await stage(page, 'idea').isVisible(), true);
        const available = await page.locator('#richiesta .public-form').evaluate((form) => form.clientWidth);
        await checkAssessmentGrid(page, available >= 672 ? 3 : available >= 480 ? 2 : 1);
      }
      if (kind === 'event') {
        assert.equal(await page.getByRole('radio', { name: 'Workshop', exact: true }).isVisible(), true);
        await screenshot(page, 'eventi-incorporato-' + width + '.png');
      }
      assert.equal(await button(page, 'Cambia tipologia di richiesta').count(), 0);
      assert.equal(await link(page, 'Torna al progetto musicale').count(), 0);
      if (kind === 'audio') {
        assert.equal(await module(page, 'mix').isVisible(), true);
        assert.equal(await module(page, 'mix').isChecked(), false);
        assert.equal(await page.getByText('Suggerite per questa fase', { exact: true }).count(), 0);
        await screenshot(page, 'produzione-incorporata-' + width + '.png');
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

test('explicit progression validates assessment and accepts zero activities', () => scenario(1440, async (page) => {
  await open(page);
  await advanceAssessment(page);
  const error = page.getByText('Scegli una risposta per continuare oppure apri I tuoi recapiti.', { exact: true });
  await error.waitFor();
  await field(page, 'project-phase').and(page.locator(':focus')).waitFor();
  assert.equal(await section(page, 'possibilities').getAttribute('aria-expanded'), 'false');
  await stage(page, 'idea').check();
  await advanceAssessment(page);
  await advanceActivities(page);
  await section(page, 'contact').and(page.locator(':focus')).waitFor();
  assert.equal(await page.locator('#contact-section-possibilities-status').textContent().then((text) => text.trim()), 'Facoltativa');
  assert.equal(await page.locator('#contact-section-possibilities-summary').count(), 0);
  await section(page, 'project').click();
  await section(page, 'possibilities').click();
  assert.equal(await stage(page, 'idea').isChecked(), true);
  for (const id of ['project', 'possibilities', 'contact']) {
    assert.equal(await section(page, id).getAttribute('aria-expanded'), 'true');
  }
  await contacts(page);
  await button(page, 'Richiedi un primo confronto').click();
  await completion(page).waitFor();
}));

test('the assessment responds to the embedded container on a wide viewport', () => scenario(1440, async (page) => {
  await open(page, '/services/project-development#richiesta');
  const panel = page.locator('#richiesta .contact-panel');
  await panel.evaluate((element) => { element.style.maxWidth = '36rem'; });
  await checkAssessmentGrid(page, 2);
  await panel.evaluate((element) => { element.style.maxWidth = '26rem'; });
  await checkAssessmentGrid(page, 1);
  await checkLayout(page);
}));

test('historical parameters, contextual changes, cancellation and browser history', () => scenario(1440, async (page) => {
  await open(page, '/contact?richiesta=produzione&attivita=mix&attivita=mastering&attivita=editing&attivita=%ZZ');
  assert.deepEqual(await selected(page), ['mix', 'mastering']);
  assert.equal(await page.locator('#contact-field-rough-mix').count(), 0);
  await open(page, '/contact?richiesta=audiovisivo&tipo=shooting&tipo=live-session&tipo=bogus');
  assert.deepEqual(await selected(page), ['photo', 'video']);
  assert.equal(await page.getByRole('checkbox', { name: 'Live session', exact: true }).isChecked(), true);
  await module(page, 'photo').uncheck();
  await advanceActivities(page);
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
  await section(page, 'contact').click();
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
  await advanceActivities(page);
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
  await link(page, 'Utilizzare uno studio').click();
  await module(page, 'studio').and(page.locator(':checked')).waitFor();
  assert.deepEqual(await selected(page), ['studio']);
  await link(page, 'Cambia esigenza').click();
  await link(page, 'Informazioni su spazi e strumentazione').click();
  await contacts(page);
  await button(page, 'Completa la richiesta').click();
  await completion(page).waitFor();

  await open(page);
  await button(page, 'La mia richiesta non riguarda un progetto musicale').click();
  await link(page, 'Altre informazioni').click();
  await field(page, 'information-note').waitFor();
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

for (const width of widths) {
  test('explicit return from alternative categories preserves the musical draft at ' + width, () => scenario(width, async (page) => {
    const change = button(page, 'Cambia tipologia di richiesta');
    const selector = page.getByRole('region', { name: 'Altre richieste', exact: true });
    const alternate = button(page, 'La mia richiesta non riguarda un progetto musicale');
    const title = page.locator('#contact-path-title');
    const back = link(page, 'Torna al progetto musicale');
    await open(page);
    await stage(page, 'mastered').check();
    await section(page, 'contact').click();
    await contacts(page);
    await field(page, 'contact-phone').fill('060000001');
    await alternate.press('Enter');
    await selector.getByRole('heading').and(page.locator(':focus')).waitFor();
    await checkLayout(page);
    await screenshot(page, 'altre-richieste-' + width + '.png');
    await page.keyboard.press('Escape');
    await alternate.and(page.locator(':focus')).waitFor();
    assert.equal(await stage(page, 'mastered').isChecked(), true);
    assert.equal(await field(page, 'contact-phone').inputValue(), '060000001');
    await alternate.click();
    await selector.getByRole('link', { name: 'Eventi e progetti culturali', exact: true }).click();
    await title.and(page.locator(':focus')).waitFor();
    await screenshot(page, 'categoria-eventi-' + width + '.png');
    await checkLayout(page);
    await checkNavigationActions(page);
    await change.click();
    await selector.getByRole('link', { name: 'Torna al progetto musicale', exact: true }).click();
    await checkSectionFocus(page, 'project');
    assert.equal(new URL(page.url()).search, '');
    assert.equal(await stage(page, 'mastered').isChecked(), true);
    await alternate.click();
    await selector.getByRole('link', { name: 'Collaborazioni', exact: true }).click();
    await title.and(page.locator(':focus')).waitFor();
    await checkLayout(page);
    await checkNavigationActions(page);
    for (const [label, screenshotName] of [['Spazi', 'categoria-spazi'], ['Altre informazioni', 'altre-informazioni']]) {
      await change.click();
      await selector.getByRole('link', { name: label, exact: true }).click();
      await title.and(page.locator(':focus')).waitFor();
      await checkLayout(page);
      await checkNavigationActions(page);
      await screenshot(page, screenshotName + '-' + width + '.png');
    }
    await back.click();
    await checkSectionFocus(page, 'project');
    assert.equal(await field(page, 'contact-phone').inputValue(), '060000001');
  }));
}

test('alternative URLs, confirmation, history and studio use share one request at a time', () => scenario(1440, async (page) => {
  await open(page, '/contact?richiesta=evento');
  await contacts(page);
  await field(page, 'event-note').fill('Nota specifica di prova');
  const back = link(page, 'Torna al progetto musicale');
  const change = button(page, 'Cambia tipologia di richiesta');
  const selector = page.getByRole('region', { name: 'Altre richieste', exact: true });
  await change.click();
  const returnFromSelector = selector.getByRole('link', { name: 'Torna al progetto musicale', exact: true });
  await returnFromSelector.click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await returnFromSelector.and(page.locator(':focus')).waitFor();
  assert.match(page.url(), /richiesta=evento$/);
  await page.keyboard.press('Escape');
  await change.and(page.locator(':focus')).waitFor();
  assert.equal(await field(page, 'event-note').inputValue(), 'Nota specifica di prova');
  await back.click();
  await button(page, 'Abbandona e cambia tipologia').click();
  await checkSectionFocus(page, 'project');
  assert.equal(new URL(page.url()).search, '');
  await page.goBack();
  await field(page, 'event-note').waitFor();
  assert.equal(await field(page, 'event-note').inputValue(), '');
  assert.equal(await field(page, 'contact-name').inputValue(), 'DrSyntheticMarker');
  await page.goForward();
  await checkSectionFocus(page, 'project');

  await button(page, 'La mia richiesta non riguarda un progetto musicale').click();
  for (const [label, search] of [
    ['Spazi', 'studi'], ['Altre informazioni', 'informazioni'], ['Collaborazioni', 'collaborazione'], ['Eventi e progetti culturali', 'evento']
  ]) {
    await selector.getByRole('link', { name: label, exact: true }).click();
    await page.waitForURL(new URL('/contact?richiesta=' + search, base).href);
    await change.click();
  }
  await selector.getByRole('link', { name: 'Spazi', exact: true }).click();
  await link(page, 'Utilizzare uno studio').click();
  await page.waitForURL(new URL('/contact?richiesta=studi&esigenza=use', base).href);
  assert.deepEqual(await selected(page), ['studio']);
  await advanceActivities(page);
  assert.equal(await field(page, 'contact-email').inputValue(), 'dr-marker@example.test');
  await back.click();
  await checkSectionFocus(page, 'project');
  assert.equal(new URL(page.url()).search, '');
  assert.deepEqual(await selected(page), []);
}));
