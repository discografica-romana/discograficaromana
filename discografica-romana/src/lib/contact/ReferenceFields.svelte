<script lang="ts">
  import { tick, type Snippet } from 'svelte';
  import type { Errors } from './form';
  import type { Answers } from './types';

  let { id, answers, errors, onanswer, feedback }: {
    id: string;
    answers: Answers;
    errors: Errors;
    onanswer: (id: string, value: readonly string[]) => void;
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
    onanswer(id, remaining);
    await tick();
    const target = remaining.length ? prefix + '-' + Math.min(index, remaining.length - 1) : prefix + '-add';
    document.getElementById(target)?.focus();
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
        oninput={(event) => {
          const value = event.currentTarget.value;
          onanswer(id, urls.map((url, position) => position === index ? value : url));
        }} />
      {#if error}<p class="contact-error" id={control + '-error'}>{error}</p>{/if}
      <button type="button" class="dr-text-link contact-link" aria-label={'Rimuovi riferimento ' + (index + 1)}
        onclick={() => remove(index)}>Rimuovi riferimento</button>
    </div>
  {/each}
  <button type="button" id={prefix + '-add'} class="dr-button dr-button-outline" onclick={add}>Aggiungi un altro riferimento</button>
  {@render feedback(id)}
</div>
