<script lang="ts">
  import { untrack } from 'svelte';
  import { getChoice, type ChoiceId } from './choices';
  import { focusContact as focus } from './focus';
  import { activeAnswers, validate, visibleFields, type Errors } from './form';
  import { musicStudioPreference, musicStudioPreferenceOptions } from './music-production';
  import { suggestedPath } from './paths';
  import {
    affectedSection, inactiveResponses, incompatibleFields, removedChoice, sameAnswer, sectionSummary,
    stillInactive, type InactiveResponse
  } from './sections';
  import type { Answers, Path } from './types';
  import FieldGroup from './FieldGroup.svelte';
  import Progress from './Progress.svelte';
  import SectionDisclosure from './SectionDisclosure.svelte';
  import Summary from './Summary.svelte';
  import VinylSummary from './VinylSummary.svelte';

  let { path, answers, embedded, onanswer, onchoose, oncomplete }: {
    path: Path;
    answers: Answers;
    embedded?: boolean;
    onanswer: (id: string, value: string | readonly string[], edited: boolean) => void;
    onchoose: (id: ChoiceId) => void;
    oncomplete: () => void;
  } = $props();

  type Notices = {
    inactive: { choice?: string; responses: InactiveResponse[] }[];
    incompatible: Record<number, string[]>;
  };
  let opened = $state<Record<string, boolean>>(untrack(() => ({ [path.steps[0].id]: true })));
  let confirmations = $state<Record<string, boolean>>({});
  let revisions = $state<Record<string, boolean>>({});
  let started = $state<Record<string, boolean>>({});
  let shownErrors = $state<Record<string, Errors>>({});
  let notices = $state<Record<string, Notices>>({});
  let badInputs = $state.raw<ReadonlySet<string>>(new Set());
  let summaryOpen = $state(false);
  let editingSummary = $state(false);
  let dismissedSuggestion = $state<ChoiceId>();

  let active = $derived(activeAnswers(path, answers));
  let validities = $derived(path.steps.map((step) => validate(step.items, answers, badInputs)));
  let confirmed = $derived(path.steps.map((step, index) =>
    Boolean(confirmations[step.id] && !revisions[step.id] && !Object.keys(validities[index]).length)));
  let firstPending = $derived(confirmed.indexOf(false));
  let ready = $derived(firstPending === -1);
  let suggestedId = $derived(path.id === 'orientamento' ? suggestedPath(answers) : undefined);
  let suggestion = $derived(suggestedId && dismissedSuggestion !== suggestedId ? getChoice(suggestedId) : undefined);

  let studio = $derived(path.id === 'produzione'
    ? musicStudioPreferenceOptions.find(({ value }) => value === answers[musicStudioPreference])
    : undefined);

  const sectionId = (id: string) => 'contact-section-' + id;
  const nextId = (id: string) => 'contact-next-' + id;

  function reach(index: number, error?: string) {
    const step = path.steps[index];
    opened[step.id] = true;
    void focus(error ? 'contact-field-' + error : sectionId(step.id));
  }

  export function preferStudio(value: string) {
    answer(0, musicStudioPreference, value);
  }

  function answer(index: number, id: string, value: string | readonly string[], badInput = false) {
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

    const inactive = inactiveResponses(active, nextActive, id);
    const incompatible: Record<number, string[]> = {};
    let earlierRevision = false;
    for (const [position, candidate] of path.steps.entries()) {
      const currentErrors = validate(candidate.items, after, nextBadInputs);
      const fields = visibleFields(candidate.items, after);
      const affected = incompatibleFields(fields, after, validities[position], currentErrors, id);
      if (affected.length) incompatible[position] = affected;

      if (changed && confirmations[candidate.id] && (index === position || affectedSection(candidate, before, after, currentErrors))) {
        confirmations[candidate.id] = false;
        revisions[candidate.id] = true;
        earlierRevision ||= position < index;
      } else if (affected.length) {
        revisions[candidate.id] = true;
      }

      const previous = shownErrors[candidate.id] ?? {};
      const referenceError = Array.isArray(value) && Object.keys(previous).some((key) => key.startsWith(id + '-'));
      shownErrors[candidate.id] = Object.fromEntries(Object.entries(currentErrors).filter(([key]) =>
        previous[key] || (referenceError && key.startsWith(id + '-'))
      ));

      for (const notice of Object.values(notices)) {
        const remaining = notice.incompatible[position]?.filter((field) => currentErrors[field] && field !== id);
        if (remaining?.length) notice.incompatible[position] = remaining;
        else delete notice.incompatible[position];
      }
    }

    if (!changed) {
      onanswer(id, value, false);
      return;
    }

    for (const notice of Object.values(notices)) {
      notice.inactive = notice.inactive.filter(({ responses }) => responses.some((response) => stillInactive(response, nextActive)));
    }
    const notice = notices[id] ?? { inactive: [], incompatible: {} };
    if (inactive.length) notice.inactive.push({ choice: removedChoice(source, before[id], value), responses: inactive });
    for (const [position, fields] of Object.entries(incompatible)) {
      const target = Number(position);
      notice.incompatible[target] = [...new Set([...(notice.incompatible[target] ?? []), ...fields])];
    }
    notices[id] = notice;
    started[step.id] = true;
    badInputs = nextBadInputs;
    if (summaryOpen) {
      summaryOpen = false;
      editingSummary = true;
    }
    if (path.id === 'orientamento' && suggestedPath(before) !== suggestedPath(after)) dismissedSuggestion = undefined;
    onanswer(id, value, true);
    // A later choice can expose questions in an earlier section, as with vinyl side durations.
    if (earlierRevision) void focus('contact-unlock-' + step.id, 'nearest');
  }

  function errorsFor(position: number) {
    const errors = shownErrors[path.steps[position].id] ?? {};
    const related = Object.values(notices).flatMap(({ incompatible }) => incompatible[position] ?? []);
    return { ...errors, ...Object.fromEntries(related.map((id) => [id, validities[position][id]])) };
  }

  function checkRequest() {
    for (const [index, step] of path.steps.entries()) {
      const errors = validate(step.items, answers, badInputs);
      const firstError = Object.keys(errors)[0];
      if (firstError || !confirmations[step.id] || revisions[step.id]) {
        if (firstError && confirmations[step.id]) {
          confirmations[step.id] = false;
          revisions[step.id] = true;
        }
        summaryOpen = false;
        shownErrors[step.id] = errors;
        reach(index, firstError);
        return false;
      }
    }
    return true;
  }

  function review() {
    if (!checkRequest()) return;
    editingSummary = false;
    summaryOpen = true;
    void focus(sectionId('summary'));
  }

  function confirm(event: SubmitEvent, index: number) {
    event.preventDefault();
    if (firstPending >= 0 && index > firstPending) return;
    const step = path.steps[index];
    const errors = validate(step.items, answers, badInputs);
    shownErrors[step.id] = errors;
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      reach(index, firstError);
      return;
    }
    confirmations[step.id] = true;
    revisions[step.id] = false;
    opened[step.id] = false;
    if (ready) review();
    else reach(firstPending);
  }

  function edit(stepId: string) {
    editingSummary = true;
    summaryOpen = false;
    reach(path.steps.findIndex((step) => step.id === stepId));
  }
</script>

{#if !embedded}<p class="dr-kicker">{path.kicker}</p>{/if}
<h2 id="contact-path-title" tabindex="-1">{path.title}</h2>
<p class="contact-intro">{path.intro}</p>
{#if !embedded && path.tags}
  <ul class="contact-tags">
    {#each path.tags as tag (tag)}<li>{tag}</li>{/each}
  </ul>
{/if}

{#if studio}
  <div class="contact-studio-preference">
    <p>Preferenza sullo studio: <strong>{studio.label}</strong></p>
    <button class="dr-text-link contact-link" type="button" aria-label="Modifica preferenza sullo studio"
      onclick={() => {
        if (summaryOpen) editingSummary = true;
        summaryOpen = false;
        reach(0, musicStudioPreference);
      }}>Modifica</button>
  </div>
{/if}

<Progress completed={confirmed.filter(Boolean).length} total={path.steps.length} />
<div class="contact-sections">
  {#each path.steps as step, index (step.id)}
    {@const locked = firstPending >= 0 && index > firstPending}
    {@const status = revisions[step.id] ? 'revision' : confirmed[index] ? 'confirmed'
      : index === firstPending || started[step.id] ? 'current' : 'pending'}
    {@const blocker = locked ? path.steps[firstPending] : undefined}
    {@const fields = visibleFields(step.items, answers)}
    {@const errors = errorsFor(index)}
    <SectionDisclosure id={step.id} title={step.heading ?? step.title} {status} {locked} current={index === firstPending}
      summary={confirmed[index] ? sectionSummary(step, answers) : undefined} open={Boolean(opened[step.id])}
      ontoggle={() => { opened[step.id] = !opened[step.id]; }}>
      {#if blocker}
        <div class="contact-section-note">
          <p id={'contact-blocker-' + step.id}>Completa prima la sezione «{blocker.heading ?? blocker.title}» per poter compilare questa sezione.</p>
          <a id={'contact-unlock-' + step.id} class="dr-text-link contact-link" href={'#' + sectionId(blocker.id)}
            aria-describedby={'contact-blocker-' + step.id}
            onclick={(event) => { event.preventDefault(); reach(firstPending); }}>
            Vai alla sezione
          </a>
        </div>
        {#if step.preview && !active[step.preview.choice]}
          <p class="contact-help">{step.preview.note}</p>
        {:else if !step.preview && fields.length < step.items.reduce((count, item) => count + ('fields' in item ? item.fields.length : 1), 0)}
          <p class="contact-help">Le domande di approfondimento vengono mostrate in base alle risposte.</p>
        {/if}
      {/if}
      <form method="dialog" novalidate autocomplete="off" onsubmit={(event) => confirm(event, index)}
        aria-labelledby={sectionId(step.id) + '-label'}>
        <fieldset class="contact-section-fields" disabled={locked}>
          {#each step.items as item (item.id)}
            <FieldGroup {item} {answers} {errors}
              onanswer={(id, value, badInput) => { if (!locked) answer(index, id, value, badInput); }}>
              {#snippet feedback(id)}
                <div class="contact-dependencies" aria-live="polite">
                  {#each notices[id]?.inactive ?? [] as notice}
                    <p class="contact-help">
                      {notice.choice ? `Le risposte per «${notice.choice}»` : 'Le risposte relative a questa scelta'}
                      non saranno incluse nella richiesta. Verranno ripristinate se selezioni nuovamente l’opzione.
                    </p>
                  {/each}
                </div>
                {#each Object.keys(notices[id]?.incompatible ?? {}) as position (position)}
                  {@const target = Number(position)}
                  {@const title = path.steps[target].heading ?? path.steps[target].title}
                  <div class="contact-section-note">
                    {#if target === index}
                      <p>Questa modifica rende incompatibile un’altra risposta in questa sezione.</p>
                      <a class="dr-text-link contact-link" href={'#contact-field-' + notices[id].incompatible[target][0]}
                        onclick={(event) => {
                          event.preventDefault();
                          reach(index, locked ? undefined : notices[id].incompatible[target][0]);
                        }}>Vai alla risposta da rivedere</a>
                    {:else}
                      <p>Questa modifica rende incompatibili alcune risposte in «{title}».</p>
                      <a class="dr-text-link contact-link" href={'#' + sectionId(path.steps[target].id)}
                        onclick={(event) => { event.preventDefault(); reach(target); }}>Vai a {title}</a>
                    {/if}
                  </div>
                {/each}
              {/snippet}
            </FieldGroup>
          {/each}
          {#if (!locked || fields.length) && path.id === 'vinile' && step.id === 'disc'}<VinylSummary {answers} />{/if}
          {#if index === 0 && suggestion}
            <aside class="contact-suggestion" aria-labelledby="contact-suggestion-title">
              <h4 id="contact-suggestion-title">Potrebbe interessarti</h4>
              <p><strong>{suggestion.title}</strong></p>
              <p>{suggestion.description}</p>
              <div class="dr-actions">
                <button type="button" class="dr-button dr-button-outline" onclick={() => onchoose(suggestion.id)}>Esplora questo percorso</button>
                <button type="button" class="dr-text-link contact-link" onclick={() => {
                  dismissedSuggestion = suggestedId;
                  void focus(nextId(step.id), 'nearest');
                }}>Continua con la tua richiesta</button>
              </div>
            </aside>
          {/if}
          {#if !locked}
            <div class="dr-actions">
              <button id={nextId(step.id)} type="submit" class="dr-button dr-button-primary">
                {editingSummary || index === path.steps.length - 1 ? path.summary.review : 'Continua'}
              </button>
            </div>
          {/if}
        </fieldset>
      </form>
    </SectionDisclosure>
  {/each}
  <SectionDisclosure id="summary" title={path.summary.title} status={ready ? 'ready' : 'unavailable'}
    open={summaryOpen && ready} disabled={!ready} ontoggle={() => { if (summaryOpen) summaryOpen = false; else review(); }}>
    {#if summaryOpen && ready}
      <Summary {path} {answers} onedit={edit} oncomplete={() => { if (checkRequest()) oncomplete(); }} />
    {/if}
  </SectionDisclosure>
</div>
