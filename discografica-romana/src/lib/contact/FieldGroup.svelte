<script lang="ts">
  import FieldControl from './FieldControl.svelte';
  import { visibleFields, type Errors } from './form';
  import type { Answers, FieldItem } from './types';

  let { item, answers, errors, onanswer }: {
    item: FieldItem;
    answers: Answers;
    errors: Errors;
    onanswer: (id: string, value: string | readonly string[], badInput?: boolean) => void;
  } = $props();
</script>

{#snippet fields()}
  {#each visibleFields([item], answers) as field (field.id)}
    <FieldControl {field} {answers} error={errors[field.id]} {onanswer} />
  {/each}
{/snippet}

{#if 'fields' in item}
  <div class="contact-field-group" class:contact-recapiti={item.id === 'contact-fields'}>
    {@render fields()}
  </div>
{:else}
  {@render fields()}
{/if}
