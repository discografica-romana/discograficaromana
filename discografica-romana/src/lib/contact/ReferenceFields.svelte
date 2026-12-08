<script lang="ts">
  import { tick, type Snippet } from 'svelte';
  import type { Errors } from './form';
  import type { AnswerHandler, Answers } from './types';

  let { id, answers, errors, onanswer, onleave, feedback }: {
    id: string;
    answers: Answers;
    errors: Errors;
    onanswer: AnswerHandler;
    onleave: (id: string) => void;
    feedback: Snippet<[string]>;
  } = $props();

  let value = $derived(answers[id]);
  let urls: readonly string[] = $derived(typeof value === 'string' ? [] : value ?? []);
  let prefix = $derived('contact-field-' + id);

  async function add() {
    const index = urls.length;
    onanswer(id, [...urls, '']);
    await tick();
    document.getElementById(prefix + '-' + index)?.focus();
  }

  async function remove(index: number) {
    const remaining = urls.filter((_, position) => position !== index);
    onanswer(id, remaining, { removedIndex: index });
    await tick();
    const target = remaining.length ? prefix + '-' + Math.min(index, remaining.length - 1) : prefix + '-add';
    document.getElementById(target)?.focus();
  }

  function input(event: Event & { currentTarget: HTMLInputElement }, index: number) {
    if (event instanceof InputEvent && event.isComposing) return;
    const value = event.currentTarget.value;
    onanswer(id, urls.map((url, position) => position === index ? value : url));
  }

  function keepInputFocused(event: MouseEvent) {
    // Let add/remove place focus after the rows update, before a blur error can shift the clicked button.
    if (event.button === 0) event.preventDefault();
  }
</script>

<div class="contact-field-group">
  {#each urls as url, index}
    {@const control = prefix + '-' + index}
    {@const error = errors[id + '-' + index]}
    <div class="contact-field">
      <label for={control}>Riferimento {index + 1}</label>
      <input id={control} type="url" value={url} aria-invalid={error ? true : undefined}
        aria-describedby={error ? control + '-error' : undefined}
        oninput={(event) => input(event, index)} oncompositionend={(event) => input(event, index)}
        onblur={() => onleave(id + '-' + index)} />
      <div aria-live="polite">{#if error}<p class="contact-error" id={control + '-error'}>{error}</p>{/if}</div>
      <button type="button" class="dr-text-link contact-link" aria-label={'Rimuovi riferimento ' + (index + 1)}
        onmousedown={keepInputFocused} onclick={() => remove(index)}>Rimuovi riferimento</button>
    </div>
  {/each}
  <button type="button" id={prefix + '-add'} class="dr-button dr-button-outline"
    onmousedown={keepInputFocused} onclick={add}>Aggiungi un altro riferimento</button>
  {@render feedback(id)}
</div>
