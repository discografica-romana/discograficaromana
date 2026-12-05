<script lang="ts">
  import { getChoice, type ChoiceId } from './choices';
  import { focusContact as focus } from './focus';
  import { musicStudioPreference, musicStudioPreferenceOptions } from './music-production';
  import { suggestedPath } from './paths';
  import { validate, type Errors } from './form';
  import type { Answers, Path } from './types';
  import FieldGroup from './FieldGroup.svelte';
  import Progress from './Progress.svelte';
  import StepNavigation from './StepNavigation.svelte';
  import Summary from './Summary.svelte';
  import VinylSummary from './VinylSummary.svelte';

  let { path, answers, embeddedIntro, onanswer, onchoose, oncomplete }: {
    path: Path;
    answers: Answers;
    embeddedIntro?: string;
    onanswer: (id: string, value: string | readonly string[]) => void;
    onchoose: (id: ChoiceId) => void;
    oncomplete: () => void;
  } = $props();

  let index = $state(0);
  let editing = $state(false);
  let errors: Errors = $state({});
  let badInputs = new Set<string>();
  let dismissedSuggestion = $state<ChoiceId>();
  let step = $derived(path.steps[index]);
  let suggestedId = $derived(path.id === 'orientamento' && index === 0 ? suggestedPath(answers) : undefined);
  let suggestion = $derived(suggestedId && dismissedSuggestion !== suggestedId ? getChoice(suggestedId) : undefined);

  let studio = $derived(path.id === 'produzione'
    ? musicStudioPreferenceOptions.find(({ value }) => value === answers[musicStudioPreference])
    : undefined);

  function goTo(next: number, nextErrors: Errors = {}) {
    index = next;
    errors = nextErrors;
    const firstError = Object.keys(nextErrors)[0];
    void focus(firstError ? 'contact-field-' + firstError : 'contact-step-title');
  }

  function answer(id: string, value: string | readonly string[], badInput = false) {
    if (badInput) badInputs.add(id);
    else badInputs.delete(id);
    const nextAnswers = { ...answers, [id]: value };
    onanswer(id, value);
    if (path.id === 'orientamento' && suggestedPath(answers) !== suggestedPath(nextAnswers)) {
      dismissedSuggestion = undefined;
    }
    const currentErrors = validate(step.items, nextAnswers, badInputs);
    const referenceError = Array.isArray(value) && Object.keys(errors).some((key) => key.startsWith(id + '-'));
    errors = Object.fromEntries(Object.entries(currentErrors).filter(([key]) =>
      errors[key] || (referenceError && key.startsWith(id + '-'))
    ));
  }

  function review() {
    for (const [stepIndex, candidate] of path.steps.entries()) {
      const result = validate(candidate.items, answers, badInputs);
      if (Object.keys(result).length) {
        goTo(stepIndex, result);
        return false;
      }
    }
    editing = false;
    goTo(path.steps.length);
    return true;
  }

  function next(event: SubmitEvent) {
    event.preventDefault();
    const result = validate(step.items, answers, badInputs);
    if (Object.keys(result).length) {
      goTo(index, result);
    } else if (editing || index === path.steps.length - 1) {
      review();
    } else {
      goTo(index + 1);
    }
  }

  function back() {
    editing = false;
    goTo(index - 1);
  }

  function edit(stepId: string) {
    editing = true;
    goTo(path.steps.findIndex((candidate) => candidate.id === stepId));
  }

  function finish() {
    if (review()) oncomplete();
  }
</script>

{#if embeddedIntro}
  <h2 id="contact-path-title" tabindex="-1">Parliamo del tuo progetto</h2>
  <p class="contact-intro">{embeddedIntro}</p>
{:else}
  <p class="dr-kicker">{path.kicker}</p>
  <h2 id="contact-path-title" tabindex="-1">{path.title}</h2>
  <p class="contact-intro">{path.intro}</p>
{/if}
{#if !embeddedIntro && path.tags}
  <ul class="contact-tags">
    {#each path.tags as tag (tag)}<li>{tag}</li>{/each}
  </ul>
{/if}

{#if studio}
  <div class="contact-studio-preference">
    <p>Preferenza sullo studio: <strong>{studio.label}</strong></p>
    <button class="dr-text-link contact-link" type="button" aria-label="Modifica preferenza sullo studio"
      onclick={() => {
        editing = index === path.steps.length || editing;
        if (index !== 0) goTo(0);
        else void focus('contact-field-' + musicStudioPreference);
      }}>Modifica</button>
  </div>
{/if}

<Progress steps={path.steps} current={index} />
{#if step}
  {#key step.id}
    <h3 id="contact-step-title" tabindex="-1">{step.heading ?? step.title}</h3>
    <form method="dialog" novalidate autocomplete="off" onsubmit={next} aria-labelledby="contact-step-title">
      {#each step.items as item (item.id)}
        <FieldGroup {item} {answers} {errors} onanswer={answer} />
      {/each}
      {#if path.id === 'vinile' && step.id === 'disc'}<VinylSummary {answers} />{/if}
      {#if suggestion}
        <aside class="contact-suggestion" aria-labelledby="contact-suggestion-title">
          <h4 id="contact-suggestion-title">Potrebbe interessarti</h4>
          <p><strong>{suggestion.title}</strong></p>
          <p>{suggestion.description}</p>
          <div class="dr-actions">
            <button type="button" class="dr-button dr-button-outline" onclick={() => onchoose(suggestion.id)}>Esplora questo percorso</button>
            <button type="button" class="dr-text-link contact-link" onclick={() => { dismissedSuggestion = suggestedId; void focus('contact-next', 'nearest'); }}>Continua con la tua richiesta</button>
          </div>
        </aside>
      {/if}
      <StepNavigation back={index > 0} next={editing || index === path.steps.length - 1 ? path.summary.review : 'Continua'} onback={back} />
    </form>
  {/key}
{:else}
  <h3 id="contact-step-title" tabindex="-1">{path.summary.title}</h3>
  <Summary {path} {answers} onedit={edit} onback={back} oncomplete={finish} />
{/if}
