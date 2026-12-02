<script lang="ts">
  import { fieldLabel } from './form';
  import type { Answers, Field } from './types';

  let { field, answers, error, onanswer }: {
    field: Field;
    answers: Answers;
    error?: string;
    onanswer: (id: string, value: string | readonly string[], badInput?: boolean) => void;
  } = $props();

  let id = $derived('contact-field-' + field.id);
  let value = $derived(answers[field.id]);
  let label = $derived(fieldLabel(field, answers));
  let description = $derived([
    field.help ? id + '-help' : '',
    error ? id + '-error' : ''
  ].filter(Boolean).join(' ') || undefined);

  function input(event: Event & { currentTarget: HTMLInputElement }) {
    const control = event.currentTarget;
    onanswer(field.id, control.value, control.validity.badInput);
  }
</script>

{#snippet question()}
  {label}
  {#if field.required}<span class="contact-required"> (obbligatorio)</span>{/if}
{/snippet}

{#snippet help()}
  {#if field.help}<p class="contact-help" id={id + '-help'}>{field.help}</p>{/if}
{/snippet}

{#snippet feedback()}
  {#if error}<p class="contact-error" id={id + '-error'}>{error}</p>{/if}
{/snippet}

{#if field.type === 'radio' || field.type === 'checkbox'}
  <fieldset class="contact-field" aria-describedby={description}>
    <legend>{@render question()}</legend>
    {@render help()}
    <div class="contact-options">
      {#each field.options as option, index (option.value)}
        <label class="contact-option">
          {#if field.type === 'radio'}
            <input id={index === 0 ? id : undefined} type="radio" name={id} value={option.value}
              checked={value === option.value} required={field.required}
              aria-describedby={description}
              onchange={() => onanswer(field.id, option.value)} />
          {:else}
            {@const selected = typeof value === 'string' ? [] : value ?? []}
            <input id={index === 0 ? id : undefined} type="checkbox" checked={selected.includes(option.value)}
              aria-invalid={error ? true : undefined} aria-describedby={description}
              onchange={(event) => onanswer(field.id, event.currentTarget.checked
                ? [...selected, option.value]
                : selected.filter((item) => item !== option.value))} />
          {/if}
          <span>{option.label}</span>
        </label>
      {/each}
    </div>
    {@render feedback()}
  </fieldset>
{:else}
  <div class="contact-field">
    <label for={id}>{@render question()}</label>
    {@render help()}
    {#if field.type === 'textarea'}
      <textarea {id} rows="4" value={typeof value === 'string' ? value : ''} placeholder={field.placeholder}
        required={field.required} aria-invalid={error ? true : undefined} aria-describedby={description}
        oninput={(event) => onanswer(field.id, event.currentTarget.value)}></textarea>
    {:else if field.type === 'select'}
      <select {id} value={typeof value === 'string' ? value : ''} required={field.required}
        aria-invalid={error ? true : undefined} aria-describedby={description}
        onchange={(event) => onanswer(field.id, event.currentTarget.value)}>
        <option value="">Seleziona un'opzione</option>
        {#each field.options as option (option.value)}
          <option value={option.value}>{option.label}</option>
        {/each}
      </select>
    {:else}
      <input {id} type={field.type === 'euro' ? 'number' : field.type}
        step={field.type === 'euro' || field.type === 'number' ? 'any' : undefined}
        value={typeof value === 'string' ? value : ''} placeholder={field.placeholder}
        required={field.required} aria-invalid={error ? true : undefined} aria-describedby={description}
        oninput={input} />
    {/if}
    {@render feedback()}
  </div>
{/if}
