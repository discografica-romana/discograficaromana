<script lang="ts">
  import { tick, type Snippet } from 'svelte';
  import { applies, fieldLabel, unknownValue, visibleOptions } from './form';
  import { numericInput } from './numeric';
  import type { AnswerHandler, Answers, Field, Option } from './types';

  let { field, answers, error, onanswer, onleave, feedback, disc, radioGroups, beforeOptions, markOptional = false, markRequired = true }: {
    field: Field;
    answers: Answers;
    error?: string;
    onanswer: AnswerHandler;
    onleave: (id: string) => void;
    feedback?: Snippet<[string]>;
    disc?: Snippet<[Field, Option]>;
    radioGroups?: readonly { label: string; values: readonly string[] }[];
    beforeOptions?: Snippet;
    markOptional?: boolean;
    markRequired?: boolean;
  } = $props();

  let id = $derived('contact-field-' + field.id);
  let openCategories = $state<Record<string, boolean>>({});
  let value = $derived(answers[field.id]);
  let selected = $derived(typeof value === 'string' ? [] : value ?? []);
  let label = $derived(fieldLabel(field, answers));
  let required = $derived(applies(field.required, answers));
  let allowUnknown = $derived('allowUnknown' in field && applies(field.allowUnknown, answers));
  let unknown = $derived(allowUnknown && value === unknownValue);
  let numeric = $derived(field.type === 'number' || field.type === 'euro');
  let description = $derived([
    field.help ? id + '-help' : '',
    error ? id + '-error' : ''
  ].filter(Boolean).join(' ') || undefined);

  function input(event: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement }) {
    if (event instanceof InputEvent && event.isComposing) return;
    const control = event.currentTarget;
    const syntax = numeric ? numericInput(control.value) : undefined;
    onanswer(field.id, control.value, {
      badInput: control.validity.badInput,
      report: syntax === 'invalid' || syntax === 'complete' || control.validity.badInput
    });
  }

  function toggle(option: string, checked: boolean) {
    if (field.type !== 'checkbox') return;
    const others = selected.filter((item) => item !== option && (!checked || item !== field.exclusive));
    onanswer(field.id, checked ? [...(option === field.exclusive ? [] : others), option] : others, { report: true });
  }

  async function remove(option: string) {
    const index = selected.indexOf(option);
    const next = selected[index + 1] ?? selected[index - 1];
    toggle(option, false);
    await tick();
    document.getElementById(next ? id + '-remove-' + next : id)?.focus();
  }
</script>

{#snippet question()}
  {label}
  {#if required && markRequired}<span class="contact-required"> (obbligatorio)</span>{/if}
  {#if !required && markOptional}<span class="contact-help"> (facoltativo)</span>{/if}
{/snippet}

{#snippet help()}
  {#if field.help}<p class="contact-help" id={id + '-help'}>{field.help}</p>{/if}
{/snippet}

{#snippet validation()}
  <div aria-live="polite">{#if error}<p class="contact-error" id={id + '-error'}>{error}</p>{/if}</div>
{/snippet}

{#snippet optionControl(option: Option, index: number, controlId: string | undefined)}
  <label class="contact-option">
    {#if field.type === 'radio'}
      <input id={controlId} type="radio" name={id} value={option.value}
        checked={value === option.value} {required}
        aria-label={option.description ? option.label : undefined}
        aria-describedby={[description, option.description ? id + '-option-' + index : ''].filter(Boolean).join(' ') || undefined}
        onchange={() => onanswer(field.id, option.value)} />
    {:else}
      <input id={controlId} type="checkbox" value={option.value} checked={selected.includes(option.value)}
        aria-invalid={error ? true : undefined} aria-label={option.description ? option.label : undefined}
        aria-describedby={[description, option.description ? id + '-option-' + index : ''].filter(Boolean).join(' ') || undefined}
        onchange={(event) => toggle(option.value, event.currentTarget.checked)} />
    {/if}
    {#if option.diameter && disc}
      <span class="contact-option-art">{@render disc(field, option)}</span>
    {:else if option.swatch}
      <span class="contact-swatch" style:background={option.swatch} aria-hidden="true"></span>
    {:else if option.ratio}
      <span class="contact-option-art" aria-hidden="true">
        <span class="contact-ratio" style:--ratio={option.ratio} style:--ratio-width={Math.min(option.ratio, 1) * 3.25 + 'rem'}></span>
      </span>
    {/if}
    <span>{option.label}
      {#if option.description}<small id={id + '-option-' + index}>{option.description}</small>{/if}
    </span>
  </label>
{/snippet}

{#if field.type === 'radio' || field.type === 'checkbox'}
  {@const options = visibleOptions(field.options, answers)}
  <fieldset class="contact-field" aria-describedby={description}
    onfocusout={(event) => {
      if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) onleave(field.id);
    }}>
    <legend>{@render question()}</legend>
    {@render help()}
    {@render beforeOptions?.()}
    {#if radioGroups}{@render validation()}{/if}
    {#if radioGroups}
      {#each radioGroups as group, groupIndex (group.label)}
        <div class="contact-phase-group" role="group" aria-label={group.label}>
          <p>{group.label}</p>
          <div class="contact-options">
            {#each options.filter(({ value }) => group.values.includes(value)) as option, index (option.value)}
              {@render optionControl(option, options.indexOf(option), groupIndex === 0 && index === 0 ? id : undefined)}
            {/each}
          </div>
        </div>
      {/each}
    {:else if field.categories}
      {#each field.categories as category, index (category.id)}
        <details class="contact-category"
          bind:open={() => openCategories[category.id] ?? index === 0, (open) => { openCategories[category.id] = open; }}>
          <summary id={index === 0 ? id : undefined}>
            {category.label} <span>({category.values.filter((value) => selected.includes(value)).length})</span>
          </summary>
          <div class="contact-options">
            {#each options.filter(({ value }) => category.values.includes(value)) as option (option.value)}
              {@render optionControl(option, 0, undefined)}
            {/each}
          </div>
        </details>
      {/each}
      <div class="contact-options">
        {#each options.filter(({ value }) => !field.categories?.some((category) => category.values.includes(value))) as option (option.value)}
          {@render optionControl(option, 0, undefined)}
        {/each}
      </div>
      {#if selected.length}
        <div class="contact-selected">
          <p>Competenze selezionate</p>
          <ul class="contact-options">
            {#each selected as value (value)}
              {@const option = options.find((option) => option.value === value)}
              {#if option}
                <li><button type="button" class="dr-button dr-button-outline" id={id + '-remove-' + value}
                  aria-label={'Rimuovi ' + option.label} onclick={() => remove(value)}>{option.label} <span aria-hidden="true">×</span></button></li>
              {/if}
            {/each}
          </ul>
        </div>
      {/if}
    {:else}
      <div class="contact-options" class:contact-visual-options={field.visual} class:contact-quantities={field.visual === 'quantity'}>
        {#each options as option, index (option.value)}
          {@render optionControl(option, index, index === 0 ? id : undefined)}
        {/each}
      </div>
    {/if}
    {#if !radioGroups}{@render validation()}{/if}
    {@render feedback?.(field.id)}
  </fieldset>
{:else}
  <div class="contact-field">
    <label for={id} id={id + '-label'}>{@render question()}</label>
    {@render help()}
    {#if field.type === 'textarea'}
      <textarea {id} rows="4" value={typeof value === 'string' ? value : ''} placeholder={field.placeholder}
        {required} aria-invalid={error ? true : undefined} aria-describedby={description}
        oninput={input} oncompositionend={input} onblur={() => onleave(field.id)}></textarea>
    {:else if field.type === 'select'}
      <select {id} value={typeof value === 'string' ? value : ''} {required}
        aria-invalid={error ? true : undefined} aria-describedby={description}
        onchange={(event) => onanswer(field.id, event.currentTarget.value, { report: true })}
        onblur={() => onleave(field.id)}>
        <option value="">Seleziona un'opzione</option>
        {#each visibleOptions(field.options, answers) as option (option.value)}
          <option value={option.value}>{option.label}</option>
        {/each}
      </select>
    {:else}
      <input {id} type={numeric ? 'text' : field.type}
        inputmode={numeric ? field.type === 'number' && (field.numeric === 'integer' || field.numeric === 'seconds') ? 'numeric' : 'decimal' : undefined}
        value={!unknown && typeof value === 'string' ? value : ''} placeholder={field.placeholder}
        disabled={unknown} {required} aria-invalid={error ? true : undefined} aria-describedby={description}
        oninput={input} oncompositionend={input} onblur={() => onleave(field.id)} />
      {#if allowUnknown}
        <div class="contact-options">
          <label class="contact-option">
            <input type="checkbox" value={unknownValue} checked={unknown} aria-describedby={id + '-label'}
              onchange={(event) => onanswer(field.id, event.currentTarget.checked ? unknownValue : '')} />
            <span>Da definire</span>
          </label>
        </div>
      {/if}
    {/if}
    {@render validation()}
    {@render feedback?.(field.id)}
  </div>
{/if}
