<script lang="ts">
  import { summarySections } from './form';
  import type { Answers } from './types';
  import { vinylPath, vinylSwatch } from './vinyl';
  import VinylDisc from './VinylDisc.svelte';

  let { answers, details = true }: { answers: Answers; details?: boolean } = $props();
  const configurationIds = ['format', 'disc-count', 'pressing', 'custom-pressing', 'finish', 'color'];
  let entries = $derived(summarySections(vinylPath, answers).find(({ id }) => id === 'disc')?.entries
    .filter(({ id }) => configurationIds.includes(id)) ?? []);
  let discSize = $derived(({ '7': 4.2, '10': 6, '12': 7.2 })[String(answers.format) as '7' | '10' | '12'] ?? 6);
</script>

<div class="vinyl-summary">
  {#if details}<h4>Configurazione del disco</h4>{/if}
  <div class="vinyl-summary-content">
    <div class="vinyl-preview" aria-hidden="true">
      {#each (answers['disc-count'] === 'double' ? [1, 2] : [1]) as disc (disc)}
        <VinylDisc size={discSize} finish={String(answers.finish ?? '')} color={vinylSwatch(answers)} />
      {/each}
    </div>
    {#if details && entries.length}
      <dl>
        {#each entries as entry (entry.id)}
          <div><dt>{entry.label}</dt><dd>{entry.display}</dd></div>
        {/each}
      </dl>
    {/if}
  </div>
  {#if details}<p class="contact-help">La configurazione esprime le tue preferenze. Disponibilità, compatibilità e costi saranno verificati dallo staff.</p>{/if}
</div>

<style>
  .vinyl-summary { margin-block: 1.45rem; }
  .vinyl-summary-content { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; margin-block: .65rem; }
  .vinyl-preview { display: flex; flex: none; }
  .vinyl-preview :global(.vinyl-disc + .vinyl-disc) { margin-inline-start: -1.65rem; }
  dl { display: grid; gap: .35rem; margin: 0; }
  dt { color: var(--dr-soft); font-size: .93rem; }
</style>
