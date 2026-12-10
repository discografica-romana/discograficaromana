<script lang="ts">
  import { Check } from 'lucide-svelte';
  import { onMount } from 'svelte';

  const publicCopy = {
    title: 'Compilazione completata.',
    message: 'La richiesta non è stata inviata.',
    newRequestLabel: 'Compila una nuova richiesta'
  };

  let { onnewrequest, copy = publicCopy }: {
    onnewrequest?: () => void;
    copy?: typeof publicCopy & { detail?: string };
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
  <h2 id={titleId} bind:this={title} tabindex="-1">{copy.title}</h2>
  <p>{copy.message}</p>
  {#if copy.detail}
    <p class="completion-detail">{copy.detail}</p>
  {/if}
  <div class="completion-actions">
    <a class="dr-button dr-button-primary" href="/" data-sveltekit-replacestate>Torna alla home</a>
    {#if onnewrequest}
      <button class="dr-text-link completion-link" type="button" onclick={onnewrequest}>{copy.newRequestLabel}</button>
    {:else}
      <a class="dr-text-link completion-link" href="/contact" data-sveltekit-replacestate>{copy.newRequestLabel}</a>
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
