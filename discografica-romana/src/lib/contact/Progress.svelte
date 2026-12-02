<script lang="ts">
  import type { Step } from './types';

  let { steps, current }: { steps: readonly Step[]; current: number } = $props();
  let labels = $derived([...steps.map((step) => step.short ?? step.title), 'Riepilogo']);
</script>

<div class="contact-progress">
  <p>Passaggio {current + 1} di {labels.length}</p>
  <ol aria-label="Avanzamento della compilazione">
    {#each labels as label, index (index)}
      <li aria-current={index === current ? 'step' : undefined}>{label}</li>
    {/each}
  </ol>
</div>
