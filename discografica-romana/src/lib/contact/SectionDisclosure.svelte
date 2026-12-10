<script lang="ts">
  import { Check, ChevronDown, Lock, RotateCcw } from 'lucide-svelte';
  import type { Snippet } from 'svelte';

  const statuses = {
    pending: 'Da compilare',
    current: 'In compilazione',
    valid: 'Completata',
    revision: 'Da rivedere',
    optional: 'Facoltativa',
    skipped: 'Saltata'
  };

  let { id, title, status, open, current = false, locked = false, summary, ontoggle, children }: {
    id: string;
    title: string;
    status: keyof typeof statuses;
    open: boolean;
    current?: boolean;
    locked?: boolean;
    summary?: string;
    ontoggle: () => void;
    children: Snippet;
  } = $props();
  const prefix = 'contact-section-';
  let heading = $derived(prefix + id);
  let showSummary = $derived(!open && Boolean(summary));
</script>

<section class="contact-section" data-status={status} class:contact-section-current={current}>
  <h3>
    <button id={heading} class="contact-section-toggle" type="button" aria-expanded={open} aria-current={current ? 'step' : undefined}
      aria-controls={heading + '-body'} aria-labelledby={heading + '-label'}
      aria-describedby={heading + '-status' + (showSummary ? ' ' + heading + '-summary' : '')} onclick={ontoggle}>
      <span class="contact-section-name">
        {#if status === 'valid'}<Check class="contact-section-check" size={18} aria-hidden="true" />{/if}
        <span class="contact-section-label" id={heading + '-label'}>{title}</span>
      </span>
      <span class="contact-section-icons">
        {#if locked}<Lock size={15} aria-hidden="true" />{/if}
        <ChevronDown class="contact-section-chevron" size={20} aria-hidden="true" />
      </span>
      <span id={heading + '-status'} class="contact-section-status"
        class:sr-only={status !== 'revision' && (open || (status !== 'optional' && status !== 'skipped'))}>
        {#if status === 'revision'}<RotateCcw size={15} aria-hidden="true" />{/if}
        {statuses[status]}
        {#if locked}<span class="sr-only">Sola consultazione.</span>{/if}
      </span>
      {#if showSummary}<span class="contact-section-summary" id={heading + '-summary'}>{summary}</span>{/if}
    </button>
  </h3>
  <div id={heading + '-body'} class="contact-section-body" hidden={!open}>
    {@render children()}
  </div>
</section>
