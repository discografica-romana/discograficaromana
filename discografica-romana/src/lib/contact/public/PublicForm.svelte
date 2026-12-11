<script lang="ts">
  import { productions } from '$lib/productions/catalog';
  import { focusContact as focus } from '../focus';
  import FieldControl from '../FieldControl.svelte';
  import Progress from '../Progress.svelte';
  import SectionDisclosure from '../SectionDisclosure.svelte';
  import { phaseGroups, publicAreas, publicModules, publicNavigationCopy, publicPhases, type PublicModule } from './catalog';
  import {
    choosePublicPhase, inspectPublicDraft, setPublicAnswer, setPublicModule,
    setPublicStudioPreference, skipPublicPhase, type PublicDraft
  } from './draft';
  import { publicContactHref, publicStudioPreferences } from './entry';
  import { publicModulesField, publicPhaseField, publicSpacePurposes, publicStudioField } from './forms';

  let { draft, view, embedded, onupdate, oncomplete, onalternative }: {
    draft: PublicDraft;
    view: ReturnType<typeof inspectPublicDraft>;
    embedded: boolean;
    onupdate: (draft: PublicDraft) => void;
    oncomplete: () => void;
    onalternative?: () => void;
  } = $props();

  const directContact = { value: 'direct-contact', label: publicNavigationCopy.directContact, group: 'other' } as const;
  const assessmentOptions = [...publicPhases, directContact];
  const groups = Object.entries(phaseGroups).map(([id, label]) => ({
    label, values: assessmentOptions.filter(({ group }) => group === id).map(({ value }) => value)
  }));
  let opened = $state<Record<string, boolean>>({});
  let touched = $state<Record<string, boolean>>({});
  let browse = $state(false);
  let projectInfo = $state(false);
  let possibilitiesSkipped = $state(false);
  let tried = $state(false);
  let project = $derived(view.form.id === 'project');
  let action = $derived('action' in view.form.summary ? view.form.summary.action : 'Completa la richiesta');
  let context = $derived(draft.entry.kind === 'project' ? draft.entry : undefined);
  let studioUse = $derived(context?.source === 'studi');
  let contextualTitle = $derived(studioUse
    ? 'Utilizzo degli studi'
    : productions.find(({ id }) => id === context?.source && (id !== 'progetto-musicale' || embedded))?.label);
  let title = $derived(project ? contextualTitle ?? 'Parliamone' : view.form.steps[0].title);
  let hideTitle = $derived(project && !embedded && !contextualTitle);
  let shortcutInAssessment = $derived(project && context?.start === 'assessment' && isOpen('project'));
  let assessmentPending = $derived(context?.start === 'assessment' && !draft.phase && !draft.skippedPhase);
  let preferred = $derived.by(() => {
    if (draft.phase) return view.suggestedModules;
    const ids = new Set<PublicModule>([...(context?.modules ?? []), ...(context?.related ?? [])]);
    for (const module of publicModules) {
      if (context?.areas?.includes(module.area)) ids.add(module.value);
    }
    return [...ids];
  });
  let otherModules = $derived(publicModules.filter(({ value }) => !preferred.includes(value)));
  let chosen = $derived(publicModules.filter(({ value }) => view.selectedModules.includes(value)));
  let reviewAvailable = $derived(view.summary.some(({ entries }) =>
    entries.some(({ id }) => !id.startsWith('public-contact-'))));

  function initialSection() {
    if (!project) return 'request';
    if (context?.seekConversation) return 'contact';
    return context?.start === 'assessment' ? 'project' : 'possibilities';
  }

  function isOpen(id: string) {
    return opened[id] ?? (!project || id === initialSection());
  }

  function sectionStatus(section: (typeof view.sections)[number], firstPending: boolean) {
    if (section.id === 'project' && !draft.phase) {
      if (draft.skippedPhase) return 'skipped';
      return assessmentPending && touched[publicPhaseField] ? 'revision' : 'optional';
    }
    if (section.id === 'possibilities' && section.valid && !chosen.length) return possibilitiesSkipped ? 'skipped' : 'optional';
    if (section.valid) return 'valid';
    if (tried || section.id === 'project' && touched[publicPhaseField]) return 'revision';
    return firstPending ? 'current' : 'pending';
  }

  function sectionSummary(id: string) {
    if (id === 'project') return draft.skippedPhase ? directContact.label : publicPhases.find(({ value }) => value === draft.phase)?.label;
    if (id === 'possibilities') {
      if (!chosen.length) return;
      const labels: string[] = chosen.slice(0, 2).map(({ label }) => label);
      if (chosen.length > 2) labels.push('+' + (chosen.length - 2));
      return labels.join(' · ');
    }
    return view.summary.find((group) => group.id === id)?.entries.slice(0, 2).map(({ display }) => display).join(' · ');
  }

  function reach(id: string, field?: string) {
    opened[id] = true;
    if (field && field.startsWith('public-project-') && field !== publicPhaseField) projectInfo = true;
    void focus(field ? 'contact-field-' + field : 'contact-section-' + id);
  }

  export function showStudio() {
    reach('possibilities', publicStudioField);
  }

  export function focusStart() {
    const section = initialSection();
    opened[section] = true;
    if (hideTitle) void focus('contact-section-' + section);
    else void focus('contact-path-title');
  }

  function updateAnswer(id: string, value: string | readonly string[]) {
    if (id === publicPhaseField) {
      if (value === directContact.value) {
        onupdate(skipPublicPhase(draft));
        return;
      }
      const phase = publicPhases.find((option) => option.value === value);
      if (!phase) return;
      onupdate(choosePublicPhase(draft, phase.value));
      possibilitiesSkipped = false;
    } else if (id === publicStudioField) {
      const choice = publicStudioPreferences.find((option) => option.value === value);
      if (choice) onupdate(setPublicStudioPreference(draft, choice.value));
    } else onupdate(setPublicAnswer(draft, id, value));
  }

  function toggleModule(id: PublicModule, selected: boolean) {
    possibilitiesSkipped = false;
    onupdate(setPublicModule(draft, id, selected));
  }

  function advance(from: 'project' | 'possibilities', to: 'possibilities' | 'contact') {
    const firstError = Object.keys(view.sections.find(({ id }) => id === from)?.errors ?? {})[0];
    if (firstError) {
      touched[firstError] = true;
      reach(from, firstError);
      return;
    }
    if (from === 'possibilities') possibilitiesSkipped = false;
    opened[from] = false;
    reach(to);
  }

  function advanceAssessment() {
    if (assessmentPending) {
      touched[publicPhaseField] = true;
      reach('project', publicPhaseField);
    } else if (draft.skippedPhase) {
      possibilitiesSkipped = true;
      opened.project = false;
      opened.possibilities = false;
      reach('contact');
    } else {
      advance('project', 'possibilities');
    }
  }

  async function clearStudio() {
    onupdate(setPublicStudioPreference(draft, null));
    await focus('contact-field-' + publicStudioField, 'nearest');
  }

  function complete(event: SubmitEvent) {
    event.preventDefault();
    const current = inspectPublicDraft(draft);
    if (current.request) oncomplete();
    else {
      tried = true;
      const first = current.sections.find(({ valid }) => !valid);
      if (first) reach(first.id, Object.keys(first.errors)[0]);
    }
  }

</script>

<h2 id="contact-path-title" class="public-title" class:sr-only={hideTitle} tabindex="-1">{title}</h2>

{#snippet alternativeLink()}
  {#if onalternative}
    <button id="public-alternative-switch" type="button" class="dr-text-link contact-link" onclick={onalternative}>
      {project && !studioUse ? publicNavigationCopy.alternative : 'Cambia tipologia di richiesta'}
    </button>
  {/if}
{/snippet}

{#snippet assessmentShortcut()}
  <div class="public-shortcuts">
    {@render alternativeLink()}
  </div>
{/snippet}

{#if onalternative && !shortcutInAssessment}
  <div class="public-navigation public-switch">
    {@render alternativeLink()}
    {#if !project || studioUse}
      <a class="dr-text-link contact-link" href="/contact">Torna al progetto musicale</a>
    {/if}
  </div>
{/if}

{#if !embedded && (studioUse || view.form.id === 'visit' || view.form.id === 'space-info')}
  <a class="dr-text-link contact-link public-switch" href={publicContactHref('studi')}>Cambia esigenza</a>
{/if}

{#snippet control(field: (typeof view.sections)[number]['fields'][number], errors: Record<string, string>, markOptional = field.id !== publicPhaseField)}
  {@const phase = field.type === 'radio' && field.id === publicPhaseField}
  <FieldControl field={phase ? { ...field, options: assessmentOptions } : field}
    answers={phase && draft.skippedPhase ? { ...view.visibleAnswers, [publicPhaseField]: directContact.value } : view.visibleAnswers}
    {markOptional} radioGroups={phase ? groups : undefined}
    beforeOptions={phase && shortcutInAssessment ? assessmentShortcut : undefined}
    error={phase
      ? assessmentPending && touched[field.id] ? 'Scegli una risposta per continuare oppure apri I tuoi recapiti.' : undefined
      : (touched[field.id] || tried) ? errors[field.id] : undefined}
    onanswer={updateAnswer} onleave={(id) => { if (errors[id]) touched[id] = true; }} />
{/snippet}

{#snippet moduleChoice(module: (typeof publicModules)[number])}
  <label class="contact-option">
    <input id={'public-module-' + module.value} type="checkbox" value={module.value}
      checked={view.selectedModules.includes(module.value)}
      onchange={(event) => toggleModule(module.value, event.currentTarget.checked)} />
    <span>{module.label}</span>
  </label>
{/snippet}

{#if view.form.id === 'spaces'}
  <ul class="contact-choices">
    {#each publicSpacePurposes as purpose (purpose.value)}
      <li><a class="contact-choice" href={publicContactHref('studi', purpose.value)}>
        <span class="contact-choice-title">{purpose.label}</span><span aria-hidden="true">→</span>
      </a></li>
    {/each}
  </ul>
{:else}
  <form class="public-form" method="dialog" novalidate autocomplete="off" onsubmit={complete}>
    <div class="contact-sections">
      {#each view.form.steps as step, index (step.id)}
        {@const section = view.sections[index]}
        {@const locked = assessmentPending && step.id === 'possibilities'}
        {@const firstPending = view.sections.find(({ valid }) => !valid)?.id === section.id}
        <SectionDisclosure id={step.id} title={step.id === 'request' ? 'La tua richiesta' : step.title}
          status={sectionStatus(section, firstPending)}
          current={firstPending} {locked} open={isOpen(step.id)}
          summary={sectionSummary(step.id)}
          ontoggle={() => { opened[step.id] = !isOpen(step.id); }}>
          {#if locked}
            <p class="contact-help">Scegli una risposta per esplorare le attività.</p>
            <button type="button" class="dr-text-link contact-link" onclick={() => reach('project')}>Vai a Stato di avanzamento</button>
          {:else if step.id === 'possibilities'}
            {@const question = section.fields.find(({ id }) => id === publicModulesField)}
            {@const studio = section.fields.find(({ id }) => id === publicStudioField)}
            <fieldset class="contact-field">
              <legend>{question?.label}</legend>
              <p class="contact-help">{question?.help}</p>
              {#if preferred.length}
                {#if context?.areas?.length && !draft.phase}
                  {#each context.areas as area (area)}
                    {@const modules = publicModules.filter((module) => module.area === area)}
                    {#if modules.length}
                      <p class="public-label">{publicAreas[area]}</p>
                      <div class="contact-options public-activities">
                        {#each modules as module (module.value)}
                          {@render moduleChoice(module)}
                        {/each}
                      </div>
                    {/if}
                  {/each}
                {:else}
                  <p class="public-label">{draft.phase ? 'Suggerite per questa fase' : 'Attività pertinenti alla richiesta'}</p>
                  <div class="contact-options public-activities">
                    {#each preferred as id (id)}
                      {@const module = publicModules.find(({ value }) => value === id)}
                      {#if module}{@render moduleChoice(module)}{/if}
                    {/each}
                  </div>
                {/if}
              {/if}
              {#if otherModules.length}
                <details class="contact-category public-disclosure" bind:open={browse}>
                  <summary>{publicNavigationCopy.otherPossibilities}</summary>
                  {#each Object.entries(publicAreas) as [area, label] (area)}
                    {@const modules = otherModules.filter((module) => module.area === area)}
                    {#if modules.length}
                      <p class="public-label">{label}</p>
                      <div class="contact-options public-activities">
                        {#each modules as module (module.value)}{@render moduleChoice(module)}{/each}
                      </div>
                    {/if}
                  {/each}
                </details>
              {/if}
            </fieldset>

            <div class="public-picked">
              <p role="status">Attività selezionate: {chosen.length}</p>
              {#if chosen.length}
                <ul aria-label="Attività selezionate">
                  {#each chosen as module (module.value)}
                    <li>
                      {#if !browse && !preferred.includes(module.value)}
                        <button type="button" class="dr-text-link contact-link" aria-label={'Modifica ' + module.label}
                          onclick={() => {
                            browse = true;
                            void focus('public-module-' + module.value, 'nearest');
                          }}>{module.label}</button>
                      {:else}
                        {module.label}
                      {/if}
                    </li>
                  {/each}
                </ul>
              {/if}
            </div>

            {#each publicModules as module (module.value)}
              {@const field = 'field' in module && section.fields.find(({ id }) => id === module.field.id)}
              {#if field}
                <section class="public-module" aria-labelledby={'public-detail-' + module.value}>
                  <h4 id={'public-detail-' + module.value}>{module.label}</h4>
                  {@render control(field, section.errors)}
                </section>
              {/if}
            {/each}
            {#if studio}
              {@render control(studio, section.errors)}
              {#if view.visibleAnswers[publicStudioField]}
                <button type="button" class="dr-text-link contact-link" onclick={() => void clearStudio()}>Rimuovi preferenza sullo studio</button>
              {/if}
            {/if}
            <div class="public-next">
              <button type="button" class="dr-button dr-button-primary" onclick={() => advance('possibilities', 'contact')}>
                Prosegui ai recapiti
              </button>
            </div>
          {:else if step.id === 'contact' && project}
            {@const optionalIds = new Set(step.items.flatMap((item) => 'fields' in item ? item.fields.map(({ id }) => id) : []))}
            {#each section.fields.filter(({ id }) => !optionalIds.has(id)) as field (field.id)}
              {@render control(field, section.errors)}
            {/each}
            <details class="contact-category public-disclosure" bind:open={projectInfo}>
              <summary>{publicNavigationCopy.addProjectInfo} <span class="public-optional">(facoltativo)</span></summary>
              {#each section.fields.filter(({ id }) => optionalIds.has(id)) as field (field.id)}
                {@render control(field, section.errors, false)}
              {/each}
            </details>
          {:else}
            {#each section.fields as field (field.id)}{@render control(field, section.errors)}{/each}
            {#if step.id === 'project'}
              <div class="public-next">
                <button type="button" class="dr-button dr-button-primary" onclick={advanceAssessment}>
                  {draft.skippedPhase ? 'Vai ai recapiti' : 'Continua'}
                </button>
              </div>
            {/if}
          {/if}
          {#if step.id === 'contact'}
            {@render finalActions()}
          {/if}
        </SectionDisclosure>
      {/each}
    </div>
  </form>
  <Progress name={hideTitle ? 'Contatti' : title}
    completed={view.sections.filter((section) => sectionStatus(section, false) === 'valid').length}
    total={view.sections.length} />
{/if}

{#snippet finalActions()}
  <div class="contact-final">
    {#if reviewAvailable}
      <details class="contact-category public-disclosure">
        <summary>Rivedi le risposte</summary>
        {#each view.summary as group (group.id)}
          <section class="public-review">
            <h3>{group.title}</h3>
            <dl>
              {#each group.entries as answer (answer.id)}
                <dt>{answer.label}</dt><dd>{answer.display}</dd>
              {/each}
            </dl>
            <button type="button" class="dr-text-link contact-link" aria-label={'Modifica ' + group.title}
              onclick={() => {
                if (group.id === 'contact' && group.entries.some(({ id }) => id.startsWith('public-project-'))) {
                  projectInfo = true;
                }
                reach(group.step);
              }}>Modifica</button>
          </section>
        {/each}
      </details>
    {/if}
    <button type="submit" class="dr-button dr-button-primary">{action}</button>
  </div>
{/snippet}

<style>
  .public-title:not(.sr-only) { margin-bottom: .65rem; }
  .public-switch { margin-block: .25rem .65rem; }
  .public-navigation {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .25rem 1.15rem;
  }
  .public-navigation :is(a, button) {
    display: inline-flex;
    align-items: center;
    min-block-size: 2.75rem;
    max-inline-size: 100%;
    margin: 0;
    padding: .2rem 0;
    font: inherit;
    line-height: 1.35;
  }
  .public-shortcuts { display: flex; flex-wrap: wrap; gap: 0 1.2rem; margin-block: .15rem .65rem; }
  .public-shortcuts button { min-height: 2.75rem; text-align: start; }
  .public-label { font-weight: 700; margin-block: .65rem .15rem; }
  .public-disclosure { margin-block: .5rem .75rem; }
  .public-optional { font-weight: 400; }
  .public-module { margin-block: .95rem; padding-inline-start: .75rem; border-inline-start: 2px solid var(--dr-line); }
  .public-module h4,
  .public-review h3 {
    margin: 0 0 .45rem;
    font: 700 1.25rem/1.2 var(--font-sans);
    letter-spacing: normal;
    text-transform: none;
  }
  .public-form :global(.contact-field > legend),
  .public-form :global(.contact-field > label) { line-height: 1.3; }
  .public-review { margin-block: .75rem; overflow-wrap: anywhere; }
  .public-review dt { font-weight: 600; }
  .public-review dd { margin: 0 0 .45rem; }
  .public-form { width: 100%; max-width: none; container: public-form / inline-size; }
  .public-title.sr-only + .public-form { margin-top: 0; }
  .public-form :global(.contact-section-summary) { white-space: normal; line-height: 1.2; }
  .public-form :global(.contact-section-body) { padding-block: .35rem 1rem; }
  .public-form :global(.contact-phase-group) { margin-block: .55rem .8rem; }
  .public-form :global(.contact-phase-group > p) { font-weight: 700; }
  .public-form :global(.contact-phase-group .contact-options) {
    display: grid;
    grid-template-columns: repeat(var(--phase-columns, 1), minmax(0, 1fr));
    grid-auto-rows: 1fr;
  }
  .public-form :global(.contact-phase-group .contact-option) { align-items: flex-start; line-height: 1.3; }
  .public-form :global(.contact-phase-group .contact-option input) { margin-block-start: .23em; }
  .public-form :global(.contact-option small) { font-size: .9rem; line-height: 1.3; }
  .public-activities { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr)); }
  .public-next { margin-block-start: .85rem; }
  .public-picked { margin-block: .65rem .25rem; font-size: .94rem; }
  .public-picked p { font-weight: 700; }
  .public-picked ul { display: flex; flex-wrap: wrap; column-gap: .9rem; padding: 0; list-style: none; }
  .public-picked button { text-align: start; }
  @container public-form (min-width: 30rem) {
    .public-form :global(.contact-phase-group .contact-options) { --phase-columns: 2; }
  }
  @container public-form (min-width: 42rem) {
    .public-form :global(.contact-phase-group .contact-options) { --phase-columns: 3; }
  }
  @media (max-width: 40rem) { .public-shortcuts { flex-direction: column; align-items: flex-start; } }
</style>
