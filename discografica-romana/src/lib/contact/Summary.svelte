<script lang="ts">
  import { summarySections } from './form';
  import type { Answers, Path } from './types';

  let { path, answers, onedit, onback, oncomplete }: {
    path: Path;
    answers: Answers;
    onedit: (step: string) => void;
    onback: () => void;
    oncomplete: () => void;
  } = $props();
</script>

{#each summarySections(path, answers) as section (section.id)}
  <section class="contact-summary">
    <header>
      <h4>{section.title}</h4>
      <button type="button" class="dr-text-link contact-link" aria-label={'Modifica ' + section.title} onclick={() => onedit(section.step)}>Modifica</button>
    </header>
    <dl>
      {#each section.entries as entry (entry.id)}
        <div>
          <dt>{entry.label}</dt>
          <dd>{entry.display}</dd>
        </div>
      {/each}
    </dl>
  </section>
{/each}
<p class="contact-help">{path.summary.note}</p>
<div class="dr-actions">
  <button type="button" class="dr-button dr-button-primary" onclick={oncomplete}>{path.summary.action}</button>
  <button type="button" class="dr-button dr-button-outline" onclick={onback}>Indietro</button>
</div>
