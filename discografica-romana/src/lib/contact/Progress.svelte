<script lang="ts">
  let { completed, total }: { completed: number; total: number } = $props();
  let label = $derived(`${completed} di ${total} sezioni completate`);
</script>

<div class="contact-progress">
  <p>{label}</p>
  <progress aria-label="Avanzamento della compilazione" aria-valuetext={label} max={total} value={completed}></progress>
  <p class="contact-progress-help">Puoi consultare tutte le sezioni. Completale in ordine per proseguire.</p>
</div>
