<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { focusContact as focus } from '../focus';
  import FieldControl from '../FieldControl.svelte';
  import Progress from '../Progress.svelte';
  import SectionDisclosure from '../SectionDisclosure.svelte';
  import { phaseGroups, publicAreas, publicModules, publicNavigationCopy, publicPhases, type PublicModule } from './catalog';
  import {
    choosePublicPhase, choosePublicSpace, inspectPublicDraft, setPublicAnswer, setPublicModule,
    setPublicStudioPreference, skipPublicPhase, type PublicDraft
  } from './draft';
  import { publicStudioPreferences } from './entry';
  import { publicModulesField, publicPhaseField, publicSpacePurposes, publicStudioField } from './forms';

  let { draft, view, onupdate, oncomplete, onalternative }: {
    draft: PublicDraft;
    view: ReturnType<typeof inspectPublicDraft>;
    onupdate: (draft: PublicDraft) => void;
    oncomplete: () => void;
    onalternative?: () => void;
  } = $props();

  const groups = Object.entries(phaseGroups).map(([id, label]) => ({
    label, values: publicPhases.filter(({ group }) => group === id).map(({ value }) => value)
  }));
  let opened = $state<Record<string, boolean>>({});
  let touched = $state<Record<string, boolean>>({});
  let browse = $state(false);
  let projectInfo = $state(false);
  let tried = $state(false);
  let phaseRequired = $derived(Boolean(view.sections[0]?.errors[publicPhaseField]));
  let project = $derived(view.form.id === 'project');
  let action = $derived('action' in view.form.summary ? view.form.summary.action : 'Completa la richiesta');
  let title = $derived(project ? 'Parliamo del tuo progetto' : view.form.steps[0].title);
  let context = $derived(draft.entry.kind === 'project' ? draft.entry : undefined);
  let shortcutsInAssessment = $derived(project && !draft.skippedPhase && context?.start === 'assessment' && isOpen('project'));
  let preferred = $derived.by(() => {
    if (draft.phase) return view.suggestedModules;
    const ids = new Set<PublicModule>([...(context?.modules ?? []), ...(context?.related ?? [])]);
    for (const module of publicModules) {
      if (context?.areas?.includes(module.area)) ids.add(module.value);
    }
    return [...ids];
  });
  let otherModules = $derived(publicModules.filter(({ value }) =>
    !preferred.includes(value) && !view.selectedModules.includes(value)));

  function isOpen(id: string) {
    return opened[id] ?? (id === 'request' || (id === 'project' ? phaseRequired : !phaseRequired));
  }

  function reach(id: string, field?: string) {
    opened[id] = true;
    if (field && field.startsWith('public-project-') && field !== publicPhaseField) projectInfo = true;
    void focus(field ? 'contact-field-' + field : 'contact-section-' + id);
  }

  export function showStudio() {
    reach('possibilities', publicStudioField);
  }

  function updateAnswer(id: string, value: string | readonly string[]) {
    if (id === publicPhaseField) {
      const phase = publicPhases.find((option) => option.value === value);
      if (!phase) return;
      opened.project = true;
      onupdate(choosePublicPhase(draft, phase.value));
    } else if (id === publicStudioField) {
      const choice = publicStudioPreferences.find((option) => option.value === value);
      if (choice) onupdate(setPublicStudioPreference(draft, choice.value));
    } else onupdate(setPublicAnswer(draft, id, value));
  }

  async function toggleModule(id: PublicModule, selected: boolean) {
    if (!selected && !preferred.includes(id)) browse = true;
    onupdate(setPublicModule(draft, id, selected));
    await tick();
    document.getElementById('public-module-' + id)?.focus({ preventScroll: true });
  }

  function chooseSpace(purpose: (typeof publicSpacePurposes)[number]['value'] | undefined) {
    const next = choosePublicSpace(draft, purpose);
    const kind = inspectPublicDraft(next).form.id;
    opened = {};
    touched = {};
    tried = false;
    onupdate(next);
    reach(kind === 'project' ? 'possibilities' : 'request');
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

  // This form is keyed by the container when the kind of entry changes.
  untrack(() => {
    if (draft.entry.kind === 'project' && draft.entry.seekConversation) opened.contact = true;
  });
</script>

<h2 id="contact-path-title" tabindex="-1">{title}</h2>

{#snippet alternativeLink()}
  {#if onalternative}
    <button id="public-alternative-switch" type="button" class="dr-text-link contact-link" onclick={onalternative}>
      {project ? publicNavigationCopy.alternative : 'Esplora altre richieste'}
    </button>
  {/if}
{/snippet}

{#snippet assessmentShortcuts()}
  <div class="dr-actions public-switch">
    <button type="button" class="dr-text-link contact-link" onclick={() => {
      onupdate(skipPublicPhase(draft));
      reach('possibilities');
    }}>{publicNavigationCopy.skipPhase}</button>
    {@render alternativeLink()}
  </div>
{/snippet}

{#if onalternative && !shortcutsInAssessment}
  <div class="dr-actions public-switch">{@render alternativeLink()}</div>
{/if}

{#if draft.entry.kind === 'spaces' && view.form.id !== 'spaces'}
  <button type="button" class="dr-text-link contact-link public-switch" onclick={() => chooseSpace(undefined)}>Cambia esigenza</button>
{/if}

{#snippet control(field: (typeof view.sections)[number]['fields'][number], errors: Record<string, string>)}
  <FieldControl {field} answers={view.visibleAnswers} markOptional={field.id !== publicPhaseField}
    radioGroups={field.id === publicPhaseField ? groups : undefined}
    afterFirstGroup={field.id === publicPhaseField && shortcutsInAssessment ? assessmentShortcuts : undefined}
    error={touched[field.id] || tried ? errors[field.id] : undefined}
    onanswer={updateAnswer} onleave={(id) => { if (errors[id]) touched[id] = true; }} />
{/snippet}

{#snippet moduleChoice(module: (typeof publicModules)[number])}
  <label class="contact-option" class:public-active={view.selectedModules.includes(module.value)}>
    <input id={'public-module-' + module.value} type="checkbox" value={module.value}
      checked={view.selectedModules.includes(module.value)}
      onchange={(event) => void toggleModule(module.value, event.currentTarget.checked)} />
    <span>{module.label}</span>
  </label>
{/snippet}

{#if view.form.id === 'spaces'}
  <ul class="contact-choices">
    {#each publicSpacePurposes as purpose (purpose.value)}
      <li><button type="button" class="contact-choice" onclick={() => chooseSpace(purpose.value)}>
        <span class="contact-choice-title">{purpose.label}</span><span aria-hidden="true">→</span>
      </button></li>
    {/each}
  </ul>
{:else}
  <form method="dialog" novalidate autocomplete="off" onsubmit={complete}>
    <div class="contact-sections">
      {#each view.form.steps as step, index (step.id)}
        {@const section = view.sections[index]}
        {@const locked = phaseRequired && step.id !== 'project'}
        {@const firstPending = view.sections.find(({ valid }) => !valid)?.id === section.id}
        {@const summary = view.summary.find(({ id }) => id === step.id)?.entries}
        <SectionDisclosure id={step.id} title={step.id === 'request' ? 'La tua richiesta' : step.title}
          status={section.valid ? 'valid' : tried ? 'revision' : firstPending ? 'current' : 'pending'}
          current={firstPending} {locked} open={isOpen(step.id)}
          summary={summary?.slice(0, 2).map(({ display }) => display).join(' · ')}
          ontoggle={() => { opened[step.id] = !isOpen(step.id); }}>
          {#if locked}
            <p class="contact-help">Scegli una fase oppure passa direttamente alle possibilità.</p>
            <button type="button" class="dr-text-link contact-link" onclick={() => reach('project')}>Vai a Il tuo progetto</button>
          {:else if step.id === 'possibilities'}
            {@const question = section.fields.find(({ id }) => id === publicModulesField)}
            <fieldset class="contact-field">
              <legend>{question?.label}</legend>
              <p class="contact-help">{question?.help}</p>
              {#if view.selectedModules.length}
                <p class="public-label">Attività selezionate</p>
                <div class="contact-options">
                  {#each publicModules.filter(({ value }) => view.selectedModules.includes(value)) as module (module.value)}
                    {@render moduleChoice(module)}
                  {/each}
                </div>
              {/if}
              {#if preferred.some((id) => !view.selectedModules.includes(id))}
                {#if context?.areas?.length && !draft.phase}
                  {#each context.areas as area (area)}
                    <p class="public-label">{publicAreas[area]}</p>
                    <div class="contact-options">
                      {#each publicModules.filter((module) => module.area === area && !view.selectedModules.includes(module.value)) as module (module.value)}
                        {@render moduleChoice(module)}
                      {/each}
                    </div>
                  {/each}
                {:else}
                  {#if draft.phase}<p class="public-label">Possibilità suggerite</p>{/if}
                  <div class="contact-options">
                    {#each preferred.filter((id) => !view.selectedModules.includes(id)) as id (id)}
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
                      <div class="contact-options">
                        {#each modules as module (module.value)}{@render moduleChoice(module)}{/each}
                      </div>
                    {/if}
                  {/each}
                </details>
              {/if}
            </fieldset>

            {#each section.fields.filter(({ id }) => id !== publicModulesField) as field (field.id)}
              {@render control(field, section.errors)}
              {#if field.id === publicStudioField && view.visibleAnswers[publicStudioField]}
                <button type="button" class="dr-text-link contact-link" onclick={() => void clearStudio()}>Rimuovi preferenza sullo studio</button>
              {/if}
            {/each}
          {:else if step.id === 'contact' && project}
            {@const optionalIds = new Set(step.items.flatMap((item) => 'fields' in item ? item.fields.map(({ id }) => id) : []))}
            <details class="contact-category public-disclosure" bind:open={projectInfo}>
              <summary>{publicNavigationCopy.addProjectInfo}</summary>
              {#each section.fields.filter(({ id }) => optionalIds.has(id)) as field (field.id)}
                {@render control(field, section.errors)}
              {/each}
            </details>
            {#each section.fields.filter(({ id }) => !optionalIds.has(id)) as field (field.id)}
              {@render control(field, section.errors)}
            {/each}
          {:else}
            {#each section.fields as field (field.id)}{@render control(field, section.errors)}{/each}
          {/if}
        </SectionDisclosure>
      {/each}
    </div>

    {#if !phaseRequired}
      <div class="contact-final">
        {#if view.summary.length}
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
                  onclick={() => reach(group.step)}>Modifica</button>
              </section>
            {/each}
          </details>
        {/if}
        <button type="submit" class="dr-button dr-button-primary">{action}</button>
      </div>
    {/if}
  </form>
  <Progress name={title} completed={view.sections.filter(({ valid }) => valid).length} total={view.sections.length} />
{/if}

<style>
  .public-switch { margin-block: .75rem 1.25rem; }
  .public-label { font-weight: 700; margin-block: 1rem .25rem; }
  .public-disclosure { margin-block: 1rem; }
  .public-active { border-color: var(--accent); }
  .public-review { margin-block: 1rem; overflow-wrap: anywhere; }
  .public-review dt { font-weight: 600; }
  .public-review dd { margin: 0 0 .45rem; }
  :global(.contact-phase-group) { margin-block: .9rem; }
  :global(.contact-phase-group > p) { font-weight: 700; }
</style>
