<script lang="ts">
  import { tick } from 'svelte';
  import { getChoice, type ChoiceId } from './choices';
  import { getPath, suggestedPath } from './paths';
  import { validate, type Errors } from './form';
  import type { Answers, Path } from './types';
  import FieldGroup from './FieldGroup.svelte';
  import Progress from './Progress.svelte';
  import StepNavigation from './StepNavigation.svelte';
  import Summary from './Summary.svelte';
  import VinylSummary from './VinylSummary.svelte';

  let { path, answers, onanswer, onchoose, oncomplete }: {
    path: Path;
    answers: Answers;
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

  async function focus(id?: string) {
    await tick();
    const target = document.getElementById(id ? 'contact-field-' + id : 'contact-step-title');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function goTo(next: number, nextErrors: Errors = {}) {
    index = next;
    errors = nextErrors;
    void focus(Object.keys(errors)[0]);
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
    errors = Object.fromEntries(Object.keys(errors).filter((key) => currentErrors[key]).map((key) => [key, currentErrors[key]]));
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

<p class="dr-kicker">{path.kicker}</p>
<h2 id="contact-path-title" tabindex="-1">{path.title}</h2>
<p class="contact-intro">{path.intro}</p>
{#if path.tags}
  <ul class="contact-tags">
    {#each path.tags as tag (tag)}<li>{tag}</li>{/each}
  </ul>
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
            {#if getPath(suggestion.id)}
              <button type="button" class="dr-button dr-button-outline" onclick={() => onchoose(suggestion.id)}>Esplora questo percorso</button>
            {:else}
              <button type="button" class="dr-button dr-button-outline" disabled>Esplora questo percorso</button>
              <span>Percorso in preparazione.</span>
            {/if}
            <button type="button" class="dr-text-link contact-link" onclick={() => { dismissedSuggestion = suggestedId; document.getElementById('contact-next')?.focus(); }}>Continua con la tua richiesta</button>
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
