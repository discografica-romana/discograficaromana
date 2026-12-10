<script lang="ts">
  import type { Snippet } from 'svelte';
  import FieldControl from './FieldControl.svelte';
  import ReferenceFields from './ReferenceFields.svelte';
  import { visibleFields, type Errors } from './form';
  import type { AnswerHandler, Answers, Field, FieldItem, Option } from './types';

  let { item, answers, errors, onanswer, onleave, feedback, disc }: {
    item: FieldItem;
    answers: Answers;
    errors: Errors;
    onanswer: AnswerHandler;
    onleave: (id: string) => void;
    feedback: Snippet<[string]>;
    disc?: Snippet<[Field, Option]>;
  } = $props();
</script>

{#snippet fields()}
  {#each visibleFields([item], answers) as field (field.id)}
    {#if field.type === 'urls'}
      <ReferenceFields id={field.id} {answers} {errors} {onanswer} {onleave} {feedback} />
    {:else}
      <FieldControl {field} {answers} error={errors[field.id]} {onanswer} {onleave} {feedback} {disc} />
    {/if}
  {/each}
{/snippet}

{#if 'fields' in item && (!item.when || item.when(answers))}
  <div class="contact-field-group" class:contact-recapiti={item.id === 'contact-fields'}>
    {#if item.title}<h4>{item.title}</h4>{/if}
    {#if item.intro}<p class="contact-help">{item.intro}</p>{/if}
    {@render fields()}
    {#if item.note}<p class="contact-help">{item.note}</p>{/if}
  </div>
{:else if !('fields' in item)}
  {@render fields()}
{/if}
