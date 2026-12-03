<script lang="ts">
  import { summarySections } from './form';
  import type { Answers, Path } from './types';
  import VinylSummary from './VinylSummary.svelte';

  let { path, answers, onedit, onback, oncomplete }: {
    path: Path;
    answers: Answers;
    onedit: (step: string) => void;
    onback: () => void;
    oncomplete: () => void;
  } = $props();
  let action = $derived(typeof path.summary.action === 'function' ? path.summary.action(answers) : path.summary.action);
  let note = $derived(typeof path.summary.note === 'function' ? path.summary.note(answers) : path.summary.note);
</script>

{#each summarySections(path, answers) as section (section.id)}
  <section class="contact-summary">
    <header>
      <h4>{section.title}</h4>
      <div class="contact-summary-edits">
        {#each section.editSteps as step (step.id)}
          <button type="button" class="dr-text-link contact-link"
            aria-label={section.editSteps.length > 1 ? 'Modifica ' + step.title + ' · ' + section.title : 'Modifica ' + section.title}
            onclick={() => onedit(step.id)}>Modifica{section.editSteps.length > 1 ? ' ' + step.title : ''}</button>
        {/each}
      </div>
    </header>
    {#if path.id === 'vinile' && section.id === 'disc'}<VinylSummary {answers} details={false} />{/if}
    {#each section.groups as group (group.id)}
      {#if group.title}<h5 class="contact-summary-group">{group.title}</h5>{/if}
      <dl>
        {#each group.entries as entry (entry.id)}
          <div>
            <dt>{entry.label}</dt>
            <dd>{#if entry.highlighted}<strong class="contact-summary-highlight">{entry.display}</strong>{:else}{entry.display}{/if}</dd>
          </div>
        {/each}
      </dl>
    {/each}
  </section>
{/each}
{#if note}<p class="contact-help">{note}</p>{/if}
<div class="dr-actions">
  <button type="button" class="dr-button dr-button-primary" onclick={oncomplete}>{action}</button>
  <button type="button" class="dr-button dr-button-outline" onclick={onback}>Indietro</button>
</div>
