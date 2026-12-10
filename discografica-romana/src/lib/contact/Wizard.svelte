<script lang="ts">
  import { tick, untrack, type Snippet } from 'svelte';
  import { focusContact as focus } from './focus';
  import { activeAnswers, isAnswered, prepareRequest, visibleFields, type PreparedRequest } from './form';
  import {
    dependentErrors, inactiveResponses, newRequirements, removedChoice, sameAnswer, sectionSummary,
    sectionValidity, stillInactive, type InactiveResponse
  } from './sections';
  import type { AnswerOptions, Answers, Path } from './types';
  import FieldGroup from './FieldGroup.svelte';
  import VinylDisc from './VinylDisc.svelte';
  import type { Field, Option } from './types';
  import Progress from './Progress.svelte';
  import SectionDisclosure from './SectionDisclosure.svelte';

  type Suggestion = { id: string; title: string; description: string };
  let { path, answers, embedded, progressName, studioPreference, suggest, sectionExtra, onanswer, onchoose, oncomplete }: {
    path: Path;
    answers: Answers;
    embedded?: boolean;
    onanswer: (id: string, value: string | readonly string[], edited: boolean) => void;
    progressName: string;
    studioPreference?: { field: string; step: number; options: readonly { value: string; label: string }[] };
    suggest?: (answers: Answers) => Suggestion | undefined;
    sectionExtra?: Snippet<[stepId: string, locked: boolean, hasFields: boolean]>;
    onchoose: (id: string) => void;
    oncomplete: (request: PreparedRequest) => void;
  } = $props();

  type Notices = {
    inactive: { choice?: string; responses: InactiveResponse[] }[];
    dependencies: Record<number, { incompatible: string[]; required: string[] }>;
  };
  let opened = $state<Record<string, boolean>>(untrack(() => ({ [path.steps[0].id]: true })));
  const manuallyClosed = new Set<string>();
  let exposed = $state<Record<string, boolean>>({});
  let notices = $state<Record<string, Notices>>({});
  let badInputs = $state.raw<ReadonlySet<string>>(new Set());
  let finalButton = $state<HTMLButtonElement>();
  let completing = false;
  let dismissedSuggestion = $state<string>();

  let active = $derived(activeAnswers(path, answers));
  let validities = $derived(path.steps.map((step) => sectionValidity(step, answers, badInputs)));
  let firstPending = $derived(validities.findIndex(({ valid }) => !valid));
  let ready = $derived(firstPending === -1);
  let action = $derived(typeof path.summary.action === 'function' ? path.summary.action(answers) : path.summary.action);
  let note = $derived(typeof path.summary.note === 'function' ? path.summary.note(answers) : path.summary.note);
  let suggested = $derived(suggest?.(answers));
  let suggestion = $derived(suggested?.id !== dismissedSuggestion ? suggested : undefined);

  let studio = $derived(studioPreference?.options.find(({ value }) => value === answers[studioPreference?.field ?? '']));

  const sectionId = (id: string) => 'contact-section-' + id;

  function reach(index: number, error?: string) {
    const step = path.steps[index];
    opened[step.id] = true;
    void focus(error ? 'contact-field-' + error : sectionId(step.id));
  }

  function toggle(id: string) {
    opened[id] = !opened[id];
    if (opened[id]) manuallyClosed.delete(id);
    else manuallyClosed.add(id);
  }

  export function preferStudio(value: string) {
    if (studioPreference) answer(studioPreference.step, studioPreference.field, value);
  }

  function answer(index: number, id: string, value: string | readonly string[],
    { badInput = false, report = false, removedIndex }: AnswerOptions = {}) {
    const before = answers;
    const after = { ...before, [id]: value };
    const badInputChanged = badInput !== badInputs.has(id);
    if (sameAnswer(before[id], value) && !badInputChanged) return;

    const step = path.steps[index];
    const source = visibleFields(step.items, before).find((field) => field.id === id);
    // Adding or removing an empty reference row changes the controls only.
    const nextActive = activeAnswers(path, after);
    const changed = source?.type !== 'urls' || !sameAnswer(active[id], nextActive[id]);
    const nextBadInputs = new Set(badInputs);
    if (badInput) nextBadInputs.add(id);
    else nextBadInputs.delete(id);

    const focused = document.activeElement;
    const inactive = inactiveResponses(active, nextActive, id);
    const notice: Notices = notices[id] ?? { inactive: [], dependencies: {} };
    const previousValue = before[id];
    if (removedIndex !== undefined && Array.isArray(previousValue)) {
      for (let position = removedIndex; position < previousValue.length; position += 1) {
        exposed[id + '-' + position] = Boolean(exposed[id + '-' + (position + 1)]);
      }
    }

    const next = path.steps.map((candidate) => {
      const { errors, valid } = sectionValidity(candidate, after, nextBadInputs);
      return { errors, valid, fields: visibleFields(candidate.items, after), dependent: dependentErrors(candidate, after, errors) };
    });
    for (const [position, candidate] of path.steps.entries()) {
      const { errors, dependent } = next[position];
      const incompatible = dependent
        .filter((field) => field !== id && errors[field] !== validities[position].errors[field]);
      const required = changed && isAnswered(before[id])
        ? newRequirements(candidate, before, after, errors) : [];
      const previous = notice.dependencies[position];
      if (incompatible.length || required.length) notice.dependencies[position] = {
        incompatible: [...new Set([...(previous?.incompatible ?? []), ...incompatible])],
        required: [...new Set([...(previous?.required ?? []), ...required])]
      };
    }
    for (const key of Object.keys(exposed)) {
      if (next.some(({ errors, fields }) => !errors[key] && fields.some((field) =>
        field.id === key || (field.type === 'urls' && key.startsWith(field.id + '-'))
      ))) delete exposed[key];
    }
    if (report && next[index].errors[id]) exposed[id] = true;

    if (inactive.length) notice.inactive.push({ choice: removedChoice(source, before[id], value), responses: inactive });
    notices[id] = notice;
    for (const entry of Object.values(notices)) {
      entry.inactive = entry.inactive.filter(({ responses }) => responses.some((response) => stillInactive(response, nextActive)));
      for (const [position, dependency] of Object.entries(entry.dependencies)) {
        const { errors, dependent } = next[Number(position)];
        dependency.incompatible = dependency.incompatible.filter((field) => dependent.includes(field));
        dependency.required = dependency.required.filter((field) => errors[field]);
        if (!dependency.incompatible.length && !dependency.required.length) delete entry.dependencies[Number(position)];
      }
    }
    const pending = next.findIndex(({ valid }) => !valid);
    const editableThrough = pending === -1 ? next.length - 1 : pending;
    if (firstPending >= 0 && editableThrough > firstPending) {
      // Several valid sections can be unlocked together after an earlier correction.
      for (let position = firstPending + 1; position <= editableThrough; position += 1) {
        const { id } = path.steps[position];
        if (opened[id]) break;
        if (next[position].valid && manuallyClosed.has(id)) continue;
        opened[id] = true;
        break;
      }
    }
    badInputs = nextBadInputs;
    if (suggest?.(before)?.id !== suggest?.(after)?.id) dismissedSuggestion = undefined;
    onanswer(id, value, changed);
    if (focused === finalButton && pending >= 0) {
      reach(pending);
    } else if (focused instanceof HTMLElement && focused.closest('form.contact-section-form')) {
      void recoverFocus(focused, index);
    }
  }

  async function recoverFocus(control: HTMLElement, index: number) {
    await tick();
    if (control.isConnected && !control.matches(':disabled') && control.getClientRects().length) return;
    if (document.activeElement !== control && document.activeElement !== document.body) return;
    const id = path.steps[index].id;
    void focus(firstPending >= 0 && index > firstPending ? 'contact-unlock-' + id : sectionId(id), 'nearest');
  }

  function errorsFor(position: number, dependent: readonly string[]) {
    return Object.fromEntries(Object.entries(validities[position].errors)
      .filter(([id]) => exposed[id] || dependent.includes(id)));
  }

  function complete() {
    if (completing) return;
    for (const [index, step] of path.steps.entries()) {
      const { valid, errors } = sectionValidity(step, answers, badInputs);
      if (!valid) {
        const keys = Object.keys(errors);
        for (const key of keys) exposed[key] = true;
        reach(index, keys[0]);
        return;
      }
    }
    const request = prepareRequest(path, answers);
    completing = true;
    oncomplete(request);
  }
</script>

{#if !embedded}<p class="dr-kicker">{path.kicker}</p>{/if}
<h2 id="contact-path-title" tabindex="-1">{path.title}</h2>
<p class="contact-intro">{path.intro}</p>

{#if studio && studioPreference}
  <div class="contact-studio-preference">
    <p>Preferenza sullo studio: <strong>{studio.label}</strong></p>
    <button class="dr-text-link contact-link" type="button" aria-label="Modifica preferenza sullo studio"
      onclick={() => studioPreference && reach(studioPreference.step, studioPreference.field)}>Modifica</button>
  </div>
{/if}

<div class="contact-sections">
  {#each path.steps as step, index (step.id)}
    {@const locked = firstPending >= 0 && index > firstPending}
    {@const blocker = locked ? path.steps[firstPending] : undefined}
    {@const fields = visibleFields(step.items, answers)}
    {@const dependent = dependentErrors(step, answers, validities[index].errors)}
    {@const changedRequirements = Object.values(notices).some(({ dependencies }) => dependencies[index]?.required.length)}
    {@const errors = errorsFor(index, dependent)}
    {@const status = Object.keys(errors).length || changedRequirements ? 'revision' : validities[index].valid ? 'valid'
      : index === firstPending ? 'current' : 'pending'}
    <SectionDisclosure id={step.id} title={step.heading ?? step.title} {status} {locked} current={index === firstPending}
      summary={validities[index].valid ? sectionSummary(step, answers) : undefined} open={Boolean(opened[step.id])}
      ontoggle={() => toggle(step.id)}>
      {#if blocker}
        <div class="contact-section-note">
          <p id={'contact-blocker-' + step.id}>Completa i campi richiesti in «{blocker.heading ?? blocker.title}» per compilare questa sezione.</p>
          <a id={'contact-unlock-' + step.id} class="dr-text-link contact-link" href={'#' + sectionId(blocker.id)}
            aria-describedby={'contact-blocker-' + step.id}
            onclick={(event) => { event.preventDefault(); reach(firstPending); }}>
            Vai alla sezione
          </a>
        </div>
        {#if step.preview && !isAnswered(answers[step.preview.choice])}
          <p class="contact-help">{step.preview.note}</p>
        {:else if !step.preview && fields.length < step.items.reduce((count, item) => count + ('fields' in item ? item.fields.length : 1), 0)}
          <p class="contact-help">Le domande di approfondimento vengono mostrate in base alle risposte.</p>
        {/if}
      {/if}
      <form class="contact-section-form" method="dialog" novalidate autocomplete="off" onsubmit={(event) => event.preventDefault()}
        aria-labelledby={sectionId(step.id) + '-label'}>
        <fieldset class="contact-section-fields" disabled={locked}>
          {#each step.items as item (item.id)}
            <FieldGroup {item} {answers} {errors} {disc}
              onanswer={(id, value, options) => { if (!locked) answer(index, id, value, options); }}
              onleave={(id) => { if (!locked && validities[index].errors[id]) exposed[id] = true; }}>
              {#snippet feedback(id)}
                <div class="contact-dependencies" aria-live="polite">
                  {#each notices[id]?.inactive ?? [] as notice}
                    <p class="contact-help">
                      {notice.choice ? `Le risposte per «${notice.choice}»` : 'Le risposte relative a questa scelta'}
                      non saranno incluse nella richiesta. Verranno ripristinate se selezioni nuovamente l’opzione.
                    </p>
                  {/each}
                </div>
                {#each Object.entries(notices[id]?.dependencies ?? {}) as [position, dependency] (position)}
                  {@const target = Number(position)}
                  {@const title = path.steps[target].heading ?? path.steps[target].title}
                  {@const targetField = dependency.incompatible[0] ?? dependency.required[0]}
                  <div class="contact-section-note" aria-live="polite">
                    {#if target === index}
                      <p>{dependency.incompatible.length ? 'Questa modifica rende incompatibile un’altra risposta in questa sezione.' : 'Questa modifica cambia i campi richiesti in questa sezione.'}</p>
                      <a class="dr-text-link contact-link" href={'#contact-field-' + targetField}
                        onclick={(event) => {
                          event.preventDefault();
                          reach(index, locked ? undefined : targetField);
                        }}>Vai al campo da rivedere</a>
                    {:else}
                      <p>{dependency.incompatible.length ? `Questa modifica rende incompatibili alcune risposte in «${title}».` : `Questa modifica cambia i campi richiesti in «${title}».`}</p>
                      <a class="dr-text-link contact-link" href={'#' + sectionId(path.steps[target].id)}
                        onclick={(event) => { event.preventDefault(); reach(target); }}>Vai a {title}</a>
                    {/if}
                  </div>
                {/each}
              {/snippet}
            </FieldGroup>
          {/each}
          {@render sectionExtra?.(step.id, locked, fields.length > 0)}
          {#if index === 0 && suggestion}
            <aside class="contact-suggestion" aria-labelledby="contact-suggestion-title">
              <h4 id="contact-suggestion-title">Potrebbe interessarti</h4>
              <p><strong>{suggestion.title}</strong></p>
              <p>{suggestion.description}</p>
              <div class="dr-actions">
                <button type="button" class="dr-button dr-button-outline" onclick={() => onchoose(suggestion.id)}>Esplora questo percorso</button>
                <button type="button" class="dr-text-link contact-link" onclick={() => {
                  dismissedSuggestion = suggestion.id;
                  void focus(sectionId(step.id), 'nearest');
                }}>Continua con la tua richiesta</button>
              </div>
            </aside>
          {/if}
        </fieldset>
      </form>
    </SectionDisclosure>
  {/each}
</div>
{#if ready}
  <div class="contact-final">
    {#if note}<p class="contact-help">{note}</p>{/if}
    <p>Puoi ancora modificare le tue risposte prima dell'invio.</p>
    <div class="dr-actions">
      <button bind:this={finalButton} type="button" class="dr-button dr-button-primary" onclick={complete}>{action}</button>
    </div>
  </div>
{/if}
<Progress name={progressName}
  completed={validities.filter(({ valid }) => valid).length} total={path.steps.length} />

{#snippet disc(field: Field, option: Option)}
  <VinylDisc size={(option.diameter ?? 0) * .34} finish={field.id === 'finish' ? option.value : undefined} />
{/snippet}
