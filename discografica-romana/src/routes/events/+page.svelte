<script lang="ts">
  import { onMount, tick } from 'svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import EventCover from '$lib/events/EventCover.svelte';
  import ProposeEvent from '$lib/events/ProposeEvent.svelte';
  import { eventHref, networkLabels, networks, publishedEvents, type NetworkId } from '$lib/events/catalog';
  import { formatEventDay, groupEvents } from '$lib/events/schedule';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let active = $state<NetworkId | 'all'>('all');
  let ready = $state(false);
  let allButton = $state<HTMLButtonElement>();
  const filters = [{ id: 'all', label: 'Tutti' }, ...networks] as const;
  const groups = $derived(groupEvents(publishedEvents, data.eventReferenceTime, active));
  const count = $derived(groups.upcoming.length + groups.archive.length);

  onMount(() => { ready = true; });

  async function reset() {
    active = 'all';
    await tick();
    allButton?.focus();
  }
</script>

<PageIntro title="Eventi" intro="Concerti, performance, incontri e ascolti: gli appuntamenti di Discografica Romana e delle realtà che ne attraversano il progetto." />

{#snippet entries(events: typeof publishedEvents)}
  <div class="events">
    {#each events as event (event.slug)}
      <article class="event">
        <div class="event-copy">
          {#if event.date}<time datetime={event.date.day}>{formatEventDay(event.date.day)}</time>{/if}
          <h3><a href={eventHref(event.slug)}>{event.title}</a></h3>
          <p>{event.venue.name} · {event.venue.city}</p>
          <p class="dr-note">{networkLabels(event.networks)} · {event.type}</p>
        </div>
        <div class="event-cover"><EventCover media={event.cover} /></div>
      </article>
    {/each}
  </div>
{/snippet}

<div class="dr-wrap dr-page-body">
  <p class="filter-label" id="event-filters">Realtà coinvolte</p>
  <div class="dr-filters" role="group" aria-labelledby="event-filters">
    {#each filters as filter (filter.id)}
      {#if filter.id === 'all'}
        <button type="button" bind:this={allButton} disabled={!ready} aria-pressed={active === 'all'} onclick={() => { active = 'all'; }}>
          {filter.label}
        </button>
      {:else}
        <button type="button" disabled={!ready} aria-pressed={active === filter.id} onclick={() => { active = filter.id; }}>
          {filter.label}
        </button>
      {/if}
    {/each}
  </div>
  <div role="status">
    {#if active !== 'all' && !count}
      <p>Nessun evento pubblicato per questa realtà.</p>
    {:else}
      <p class="sr-only">{count} {count === 1 ? 'evento' : 'eventi'}</p>
    {/if}
  </div>
  {#if active !== 'all' && !count}
    <button class="dr-button dr-button-outline reset" type="button" onclick={reset}>Mostra tutti</button>
  {:else}
    <section>
      <SectionHeading title="In programma" />
      {#if groups.upcoming.length}
        {@render entries(groups.upcoming)}
      {:else}
        <p>Non ci sono nuove date pubblicate.</p>
      {/if}
    </section>
    {#if groups.archive.length}
      <section class="dr-section dr-section-line">
        <SectionHeading title="Archivio" />
        {@render entries(groups.archive)}
      </section>
    {/if}
  {/if}
  <ProposeEvent />
</div>

<style>
  .filter-label { margin-bottom: .5rem; font-weight: 700; }
  .dr-filters { margin-bottom: 2rem; }
  .dr-filters button[aria-pressed='true'] { text-decoration: underline; text-underline-offset: .2em; }
  .reset { margin-top: 1rem; }
  .event {
    display: grid;
    gap: 1rem;
    align-items: center;
    padding-block: 1.25rem;
    border-block-start: 1px solid var(--dr-line);
  }
  .event-copy { display: grid; gap: .45rem; }
  .event-copy time { color: var(--accent); }
  .event-copy h3 { font-size: clamp(1.45rem, 3.3vw, 2.45rem); }
  .event-copy a { color: inherit; text-decoration: underline; text-underline-offset: .14em; }
  .event-copy a:hover { color: var(--accent); }
  .event-cover { width: 100%; max-width: 13rem; }

  @media (min-width: 48rem) {
    .event { grid-template-columns: minmax(0, 13rem) minmax(0, 1fr); gap: clamp(1.25rem, 5vw, 4rem); }
    .event-cover { grid-column: 1; grid-row: 1; }
    .event-copy { grid-column: 2; grid-row: 1; }
  }
</style>
