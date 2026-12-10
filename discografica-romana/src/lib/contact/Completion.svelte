<script lang="ts">
  import { Check } from 'lucide-svelte';
  import { onMount } from 'svelte';

  let { onnewrequest, simulatedConfirmation = true }: {
    onnewrequest?: () => void;
    simulatedConfirmation?: boolean;
  } = $props();
  const titleId = $props.id();
  let title = $state<HTMLHeadingElement>();

  onMount(() => {
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
</script>

<section class="completion" aria-labelledby={titleId}>
  <span class="completion-icon" aria-hidden="true"><Check size={32} /></span>
  <h2 id={titleId} bind:this={title} tabindex="-1">{simulatedConfirmation ? 'Richiesta inviata.' : 'Compilazione completata.'}</h2>
  {#if simulatedConfirmation}
    <p>Grazie per averci contattato.</p>
    <p class="completion-detail">Il nostro team valuterà la tua richiesta e ti ricontatterà per definire insieme i prossimi passi.</p>
  {:else}
    <p>La richiesta non è stata inviata.</p>
  {/if}
  <div class="completion-actions">
    <a class="dr-button dr-button-primary" href="/" data-sveltekit-replacestate>Torna alla home</a>
    {#if onnewrequest}
      <button class="dr-text-link completion-link" type="button" onclick={onnewrequest}>{simulatedConfirmation ? "Invia un'altra richiesta" : 'Compila una nuova richiesta'}</button>
    {:else}
      <a class="dr-text-link completion-link" href="/contact" data-sveltekit-replacestate>{simulatedConfirmation ? "Invia un'altra richiesta" : 'Compila una nuova richiesta'}</a>
    {/if}
  </div>
</section>

<style>
  .completion {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: clamp(2.5rem, 8vw, 6rem) 1rem;
    text-align: center;
  }

  .completion-icon {
    display: grid;
    place-items: center;
    width: 4.5rem;
    height: 4.5rem;
    margin-bottom: .5rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    color: var(--accent);
  }

  .completion-detail { max-width: 46ch; color: var(--dr-soft); }
  .completion-actions { display: flex; flex-direction: column; align-items: center; gap: .55rem; margin-top: .75rem; }
  .completion-link { min-height: 2.75rem; padding: .25rem .5rem; border: 0; background: transparent; font: inherit; cursor: pointer; }
</style>
