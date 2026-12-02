<script lang="ts">
  let { back, next, onback }: { back: boolean; next: string; onback: () => void } = $props();
</script>

<div class="dr-actions">
  <button id="contact-next" type="submit" class="dr-button dr-button-primary">{next}</button>
  {#if back}<button type="button" class="dr-button dr-button-outline" onclick={onback}>Indietro</button>{/if}
</div>
