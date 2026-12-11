import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { outputFiles, metafile } = await build({
  stdin: {
    contents: `
      export * from './src/lib/contact/public/catalog';
      export * from './src/lib/contact/public/forms';
      export * from './src/lib/contact/public/entry';
      export * from './src/lib/contact/public/draft';
    `,
    resolveDir: fileURLToPath(new URL('../', import.meta.url))
  },
  bundle: true,
  metafile: true,
  format: 'esm',
  platform: 'node',
  write: false
});
const {
  publicPhases, phaseGroups, publicAreas, publicModules, suggestPublicModules,
  resolvePublicEntry, publicAlternativeEntries, publicAlternativeChoices,
  publicPhaseField, publicModulesField, publicStudioField, videoInterestsField,
  createPublicDraft, changePublicEntry, choosePublicPhase,
  setPublicModule, setPublicStudioPreference, setPublicAnswer, inspectPublicDraft
} = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

const entry = (path = '/contact', studio) => resolvePublicEntry(new URL(path, 'https://example.test'), studio);
const start = (path) => createPublicDraft(entry(path));
const details = (view) => view.sections.flatMap(({ fields }) => fields);
const errors = (view) => Object.assign({}, ...view.sections.map((section) => section.errors));
const withContacts = (draft) => setPublicAnswer(setPublicAnswer(draft, 'public-contact-name', 'Test'), 'public-contact-email', 'test@example.test');

test('public catalog covers all phases, macroareas and suggestions without preselection', () => {
  const expected = {
    idea: ['development', 'arrangement', 'residency'],
    writing: ['development', 'arrangement', 'residency'],
    written: ['arrangement', 'production', 'recording', 'residency'],
    demo: ['arrangement', 'production', 'recording', 'residency'],
    recording: ['recording', 'mix', 'studio'],
    recorded: ['mix', 'mastering', 'design'],
    mixed: ['mastering', 'design', 'photo', 'vinyl'],
    mastered: ['vinyl', 'distribution', 'design', 'photo', 'video', 'promotion', 'live'],
    published: ['promotion', 'live', 'photo', 'video', 'distribution', 'design'],
    varied: ['development', 'production', 'mix', 'distribution'],
    unknown: ['development', 'production', 'distribution']
  };
  assert.deepEqual(publicPhases.map(({ value }) => value), Object.keys(expected));
  assert.equal(new Set(publicModules.map(({ value }) => value)).size, 16);
  assert.deepEqual(new Set(publicPhases.map(({ group }) => group)), new Set(Object.keys(phaseGroups)));
  assert.deepEqual(new Set(publicModules.map(({ area }) => area)), new Set(Object.keys(publicAreas)));
  for (const [phase, modules] of Object.entries(expected)) {
    const view = inspectPublicDraft(choosePublicPhase(withContacts(start()), phase));
    assert.deepEqual(view.suggestedModules, modules);
    assert.ok(modules.every((id) => publicModules.some(({ value }) => value === id)));
    assert.deepEqual(view.selectedModules, []);
    assert.equal(view.request.values[publicPhaseField], phase);
    assert.equal(view.request.values[publicModulesField], undefined);
  }
  assert.deepEqual(suggestPublicModules(undefined), []);
});

test('contact details and message work without a phase, and clearing the phase preserves other answers', () => {
  const generic = withContacts(start());
  const view = inspectPublicDraft(generic);
  assert.ok(view.request);
  assert.deepEqual(view.sections.map(({ id }) => id), ['contact', 'project', 'possibilities', 'project-info']);
  assert.deepEqual(view.sections[0].fields.map(({ id }) => id), [
    'public-contact-name', 'public-contact-email', 'public-contact-phone', 'public-project-note'
  ]);
  assert.equal(view.request.values[publicPhaseField], undefined);
  assert.deepEqual(view.suggestedModules, []);
  const message = setPublicAnswer(generic, 'public-project-note', 'Messaggio di prova');
  assert.equal(inspectPublicDraft(message).request.values['public-project-note'], 'Messaggio di prova');
  const withPhase = choosePublicPhase(message, 'demo');
  const withModule = setPublicModule(withPhase, 'video', true);
  const directDraft = choosePublicPhase(setPublicAnswer(withModule, videoInterestsField, ['live-session']), undefined);
  const direct = inspectPublicDraft(directDraft);
  assert.equal(direct.request.values[publicPhaseField], undefined);
  assert.deepEqual(direct.suggestedModules, []);
  assert.deepEqual(direct.request.values[publicModulesField], ['video']);
  assert.deepEqual(direct.request.values[videoInterestsField], ['live-session']);
  assert.equal(direct.request.values['public-project-note'], 'Messaggio di prova');
  const next = choosePublicPhase(directDraft, 'mastered');
  assert.equal(inspectPublicDraft(next).request.values[publicPhaseField], 'mastered');
  const vinyl = inspectPublicDraft(withContacts(start('/services/vinile#richiesta')));
  assert.deepEqual(vinyl.request.values[publicModulesField], ['vinyl']);
  assert.equal(vinyl.request.values[publicPhaseField], undefined);
  assert.equal(vinyl.sections.length, 4);
  assert.deepEqual(Object.keys(vinyl.request.values).sort(), [
    'public-contact-email', 'public-contact-name', publicModulesField
  ].sort());
  assert.ok(inspectPublicDraft(withContacts(start('/contact?richiesta=produzione'))).request);
});

test('public fields are independent, optional and excluded while their module is inactive', () => {
  let draft = choosePublicPhase(withContacts(start()), 'mastered');
  for (const module of ['design', 'video', 'mix', 'distribution']) draft = setPublicModule(draft, module, true);
  draft = setPublicAnswer(draft, 'public-design-identity', 'partial');
  draft = setPublicAnswer(draft, videoInterestsField, ['live-session', 'event']);
  draft = setPublicAnswer(draft, 'public-distribution-interests', ['new', 'digital']);
  draft = choosePublicPhase(draft, 'idea');
  const selected = inspectPublicDraft(draft);
  assert.deepEqual(selected.selectedModules, ['mix', 'design', 'video', 'distribution']);
  assert.deepEqual(selected.request.values[videoInterestsField], ['live-session', 'event']);
  assert.equal(selected.request.values['public-design-identity'], 'partial');
  assert.deepEqual(selected.request.values['public-distribution-interests'], ['new', 'digital']);

  // A stale invalid value counts while active, and must be ignored once hidden.
  draft = setPublicAnswer(draft, videoInterestsField, ['unexpected']);
  assert.ok(errors(inspectPublicDraft(draft))[videoInterestsField]);
  draft = setPublicModule(draft, 'video', false);
  const inactive = inspectPublicDraft(draft);
  assert.ok(inactive.request);
  assert.equal(inactive.visibleAnswers[videoInterestsField], undefined);
  assert.equal(inactive.request.values[videoInterestsField], undefined);
  assert.ok(!inactive.summary.flatMap(({ entries }) => entries).some(({ id }) => id === videoInterestsField));
  assert.equal(setPublicAnswer(draft, videoInterestsField, ['social']), draft);

  draft = setPublicModule(draft, 'video', true);
  assert.ok(errors(inspectPublicDraft(draft))[videoInterestsField]);
  draft = setPublicAnswer(draft, videoInterestsField, ['live-session', 'event']);
  draft = setPublicModule(setPublicModule(draft, 'video', false), 'video', true);
  assert.deepEqual(inspectPublicDraft(draft).request.values[videoInterestsField], ['live-session', 'event']);
});

test('optional whitespace is empty, while email and HTTP(S) links still validate', () => {
  let draft = withContacts(start());
  for (const id of ['public-project-note', 'public-project-references', 'public-project-link', 'public-contact-phone']) {
    draft = setPublicAnswer(draft, id, '  ');
  }
  assert.deepEqual(inspectPublicDraft(draft).request.values, {
    'public-contact-name': 'Test', 'public-contact-email': 'test@example.test'
  });
  draft = setPublicAnswer(draft, 'public-project-link', 'ftp://example.test');
  draft = setPublicAnswer(draft, 'public-contact-email', 'incorrect');
  assert.deepEqual(Object.keys(errors(inspectPublicDraft(draft))).sort(), ['public-contact-email', 'public-project-link']);
  draft = setPublicAnswer(withContacts(draft), 'public-project-link', '  https://example.test  ');
  assert.equal(inspectPublicDraft(draft).request.values['public-project-link'], 'https://example.test');
  assert.equal(inspectPublicDraft(draft).visibleAnswers['public-project-link'], '  https://example.test  ');

  draft = setPublicAnswer(draft, 'public-project-profile', 'artist');
  draft = setPublicAnswer(draft, 'public-project-entity', 'Profilo sintetico');
  draft = setPublicAnswer(draft, 'public-project-profile', 'other');
  assert.equal(inspectPublicDraft(draft).request.values['public-project-entity'], undefined);
  draft = setPublicAnswer(draft, 'public-project-profile', 'artist');
  assert.equal(inspectPublicDraft(draft).request.values['public-project-entity'], 'Profilo sintetico');
});

test('all seven details agree with their historical Contatti entry', () => {
  for (const [id, route] of Object.entries({
    'progetto-musicale': '/services/project-development', residenza: '/residencies',
    vinile: '/services/vinile', produzione: '/services/produzione-musicale',
    audiovisivo: '/services/foto-video-live-session', uscita: '/services/distribuzione-uscita',
    evento: '/services/eventi-progetti-culturali'
  })) {
    assert.deepEqual(entry(route), entry('/contact?richiesta=' + id));
    assert.deepEqual(entry(route + '#richiesta'), entry(route));
  }
  assert.equal(entry('/contact?richiesta=orientamento').start, 'assessment');
  assert.deepEqual(entry('/contact?richiesta=altro'), publicAlternativeEntries.collaboration);
  assert.deepEqual(entry('/contact?richiesta=studi&esigenza=visit'), { kind: 'visit', source: 'studi' });
  assert.deepEqual(entry('/contact?richiesta=studi&esigenza=use').modules, ['studio']);
  for (const purpose of ['', 'gear', 'unknown']) assert.equal(entry('/contact?richiesta=studi&esigenza=' + purpose).kind, 'spaces');
  for (const path of ['/contact?richiesta=unknown', '/contact?richiesta=constructor', '/contact?attivita=mix',
    '/contact?richiesta=%ZZ', '/unknown?richiesta=vinile']) assert.deepEqual(entry(path), entry());
});

test('historical activity and content parameters are filtered, deduplicated and scoped', () => {
  const music = entry('/contact?richiesta=produzione&attivita=bogus&attivita=guidance&attivita=writing&attivita=production&attivita=recording&attivita=editing&attivita=mix&attivita=mastering');
  assert.deepEqual(music.modules, ['development', 'production', 'recording', 'mix', 'mastering']);
  assert.deepEqual(music.areas, ['development', 'postproduction']);
  assert.equal(music.seekConversation, undefined);
  const guidance = entry('/contact?richiesta=produzione&attivita=guidance');
  assert.deepEqual(guidance.modules, []);
  assert.equal(guidance.seekConversation, true);

  const video = entry('/contact?richiesta=audiovisivo&tipo=shooting&tipo=live-session&tipo=live-session&tipo=event&tipo=bad');
  assert.deepEqual(video.modules, ['photo', 'video']);
  assert.deepEqual(video.videoInterests, ['live-session', 'event']);
  assert.equal(video.kind, 'project');
  for (const value of ['music-video', 'live-session', 'social', 'documentary', 'event', 'advertising', 'other']) {
    assert.deepEqual(entry('/contact?richiesta=audiovisivo&tipo=' + value).videoInterests, [value]);
  }
  assert.deepEqual(entry('/contact?richiesta=audiovisivo&attivita=mix&tipo=bogus').modules, []);
  assert.deepEqual(entry('/contact?richiesta=uscita').related, ['vinyl', 'design', 'promotion']);
});

test('new parameters for the same path require confirmation and replace only contextual choices', () => {
  let draft = withContacts(start('/contact?richiesta=audiovisivo&tipo=shooting&tipo=live-session'));
  draft = setPublicModule(draft, 'photo', true);
  draft = setPublicModule(draft, 'design', true);
  draft = setPublicAnswer(draft, 'public-design-identity', 'yes');

  const reordered = entry('/contact?richiesta=audiovisivo&tipo=live-session&tipo=shooting&tipo=shooting');
  assert.equal(changePublicEntry(draft, reordered).status, 'unchanged');
  const next = entry('/contact?richiesta=audiovisivo&tipo=event');
  assert.equal(changePublicEntry(draft, next).status, 'confirmation-required');
  assert.equal(changePublicEntry(draft, next).draft, draft);
  assert.deepEqual(inspectPublicDraft(draft).request.values[videoInterestsField], ['live-session']);
  const confirmed = changePublicEntry(draft, next, true).draft;
  assert.deepEqual(inspectPublicDraft(confirmed).selectedModules, ['design', 'photo', 'video']);
  assert.deepEqual(inspectPublicDraft(confirmed).request.values[videoInterestsField], ['event']);

  const explicit = setPublicAnswer(confirmed, videoInterestsField, []);
  const withRemovedVideo = setPublicModule(explicit, 'video', false);
  const back = changePublicEntry(withRemovedVideo, reordered, true).draft;
  assert.deepEqual(inspectPublicDraft(back).selectedModules, ['design', 'photo']);
  assert.equal(inspectPublicDraft(setPublicModule(back, 'video', true)).request.values[videoInterestsField], undefined);
  assert.equal(inspectPublicDraft(back).request.values['public-design-identity'], 'yes');
  assert.equal(inspectPublicDraft(back).request.values['public-contact-email'], 'test@example.test');
  const noVideo = changePublicEntry(confirmed, entry('/contact?richiesta=audiovisivo&tipo=shooting'), true).draft;
  assert.deepEqual(inspectPublicDraft(noVideo).selectedModules, ['design', 'photo']);
  assert.equal(inspectPublicDraft(noVideo).request.values[videoInterestsField], undefined);
});

test('studio preference is separate, editable and removable, including in an empty module selection', () => {
  const route = '/services/produzione-musicale#richiesta';
  for (const studio of ['quiet-chaos', 'enisslab', 'bimbo-records']) {
    assert.equal(entry(route, studio).studioPreference, studio);
    assert.deepEqual(entry(route, studio).modules, []);
  }
  assert.equal(entry(route, 'studio-1').studioPreference, undefined);
  assert.equal(entry('/contact?richiesta=produzione&studio=quiet-chaos').studioPreference, undefined);
  assert.equal(entry('/services/vinile#richiesta', 'quiet-chaos').studioPreference, undefined);

  const draft = withContacts(createPublicDraft(entry(route, 'quiet-chaos')));
  assert.equal(inspectPublicDraft(draft).request.values[publicStudioField], 'quiet-chaos');
  const explicit = setPublicStudioPreference(draft, 'enisslab');
  const next = changePublicEntry(explicit, entry(route, 'bimbo-records'), true).draft;
  assert.equal(inspectPublicDraft(next).request.values[publicStudioField], 'enisslab');
  const cleared = inspectPublicDraft(setPublicStudioPreference(next, null));
  assert.equal(cleared.request.values[publicStudioField], undefined);
  assert.deepEqual(cleared.selectedModules, []);
});

test('alternative requests share only contact fields and complete without assessment', () => {
  assert.deepEqual(publicAlternativeChoices.map(({ value }) => value), Object.keys(publicAlternativeEntries));
  const spaces = createPublicDraft(publicAlternativeEntries.spaces);
  assert.equal(inspectPublicDraft(spaces).request, undefined);
  const use = inspectPublicDraft(withContacts(start('/contact?richiesta=studi&esigenza=use')));
  assert.deepEqual(use.request.values[publicModulesField], ['studio']);
  assert.equal(use.request.values[publicPhaseField], undefined);

  const alternatives = [
    createPublicDraft(publicAlternativeEntries.event),
    createPublicDraft(publicAlternativeEntries.collaboration),
    start('/contact?richiesta=studi&esigenza=visit'),
    start('/contact?richiesta=studi&esigenza=info')
  ];
  for (const draft of alternatives) {
    const view = inspectPublicDraft(withContacts(draft));
    assert.ok(view.request);
    assert.ok(!details(view).some(({ id }) => [publicPhaseField, publicModulesField].includes(id)));
    assert.deepEqual(Object.keys(view.request.values).sort(), ['public-contact-email', 'public-contact-name']);
  }
  let information = withContacts(createPublicDraft(publicAlternativeEntries.information));
  information = setPublicAnswer(information, 'public-information-note', '  ');
  assert.deepEqual(Object.keys(errors(inspectPublicDraft(information))), ['public-information-note']);
  information = setPublicAnswer(information, 'public-information-note', 'Test');
  assert.ok(inspectPublicDraft(information).request);
});

test('public field identifiers do not collide and the public module graph has no operational registry', () => {
  const project = publicModules.reduce((draft, { value }) => setPublicModule(draft, value, true),
    createPublicDraft(entry('/services/produzione-musicale', 'enisslab')));
  const projectView = inspectPublicDraft(setPublicAnswer(project, 'public-project-profile', 'organization'));
  const all = [projectView, ...Object.values(publicAlternativeEntries).map((value) => inspectPublicDraft(createPublicDraft(value))),
    inspectPublicDraft(start('/contact?richiesta=studi&esigenza=visit')),
    inspectPublicDraft(start('/contact?richiesta=studi&esigenza=info'))];
  const ids = all.flatMap((view) => details(view).map(({ id }) => id)).filter((id) => !id.startsWith('public-contact-'));
  assert.ok(ids.every((id) => id.startsWith('public-')));
  assert.equal(new Set(ids).size, ids.length);
  const inputs = Object.keys(metafile.inputs).map((file) => file.replaceAll('\\', '/'));
  const shared = ['contact/form.ts', 'contact/groups.ts', 'contact/numeric.ts', 'contact/sections.ts', 'productions/studios.ts'];
  const unexpected = inputs.filter((file) =>
    file !== '<stdin>' && !file.includes('/contact/public/') && !shared.some((name) => file.endsWith('/' + name)));
  assert.deepEqual(unexpected, []);
});

test('alternative navigation preserves the project and contacts and guards incompatible answers', () => {
  const generic = entry('/contact');
  const project = setPublicModule(choosePublicPhase(withContacts(start()), 'recorded'), 'video', true);
  const { draft: event } = changePublicEntry(project, entry('/contact?richiesta=evento'));
  assert.equal(event.entry.kind, 'event');
  const answered = setPublicAnswer(event, 'public-event-note', 'Nota di test');
  assert.equal(changePublicEntry(answered, generic).reason, 'answers');
  const { draft: restored } = changePublicEntry(answered, generic, true);
  const view = inspectPublicDraft(restored);
  assert.equal(view.request.values[publicPhaseField], 'recorded');
  assert.deepEqual(view.selectedModules, ['video']);
  assert.equal(restored.fieldAnswers['public-contact-email'], project.fieldAnswers['public-contact-email']);
  assert.equal(restored.fieldAnswers['public-event-note'], undefined);
  assert.equal(entry('/contact?richiesta=informazioni').kind, 'information');
});
