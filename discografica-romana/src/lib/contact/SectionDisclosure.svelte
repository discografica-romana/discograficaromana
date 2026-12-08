<script lang="ts">
  import { Check, ChevronDown, Circle, Lock, Pencil, RotateCcw } from 'lucide-svelte';
  import type { Snippet } from 'svelte';

  const statuses = {
    pending: { label: 'Da compilare', icon: Circle },
    current: { label: 'In compilazione', icon: Pencil },
    confirmed: { label: 'Completata', icon: Check },
    revision: { label: 'Da rivedere', icon: RotateCcw },
    ready: { label: 'Disponibile', icon: Check },
    unavailable: { label: 'Non disponibile', icon: Lock }
  };

  let { id, title, status, open, locked = false, disabled = false, summary, ontoggle, children }: {
    id: string;
    title: string;
    status: keyof typeof statuses;
    open: boolean;
    locked?: boolean;
    disabled?: boolean;
    summary?: string;
    ontoggle: () => void;
    children: Snippet;
  } = $props();
  const prefix = 'contact-section-';
  let heading = $derived(prefix + id);
  let Icon = $derived(statuses[status].icon);
</script>

<section class="contact-section" data-status={status}>
  <h3>
    <button id={heading} class="contact-section-toggle" type="button" aria-expanded={open}
      aria-controls={heading + '-body'} aria-labelledby={heading + '-label'}
      aria-describedby={heading + '-status' + (summary ? ' ' + heading + '-summary' : '')} {disabled} onclick={ontoggle}>
      <span class="contact-section-label" id={heading + '-label'}>{title}</span>
      <span class="contact-section-status" id={heading + '-status'}>
        <Icon size={16} aria-hidden="true" /> {statuses[status].label}
        {#if locked && !disabled}<span class="contact-section-lock"><Lock size={14} aria-hidden="true" /> Sola consultazione</span>{/if}
      </span>
      {#if summary}<span class="contact-section-summary" id={heading + '-summary'}>{summary}</span>{/if}
      {#if !disabled}<ChevronDown class="contact-section-chevron" size={20} aria-hidden="true" />{/if}
    </button>
  </h3>
  <div id={heading + '-body'} class="contact-section-body" hidden={!open}>
    {@render children()}
  </div>
</section>
