<script lang="ts">
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import EventCover from '$lib/events/EventCover.svelte';
  import ProposeEvent from '$lib/events/ProposeEvent.svelte';
  import { eventHref, networkLabels, publishedEvents } from '$lib/events/catalog';
  import { eventStatus, formatEventDay, formatEventTime } from '$lib/events/schedule';
  import { articles } from '$lib/magazine/content';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const event = $derived(data.event);
  const status = $derived(eventStatus(event.date, data.eventReferenceTime));
  const labels = { upcoming: 'In programma', ongoing: 'In corso', today: 'Oggi', archive: 'In archivio', undated: '' };
  const officialLink = $derived(status === 'upcoming' || status === 'today' ? event.upcomingLink ?? event.source : event.source);
  const article = $derived(articles.find(({ slug }) => slug === event.documentation?.articleSlug));
  const related = $derived(publishedEvents
    .filter((entry) => entry.slug !== event.slug && entry.networks.some((id) => event.networks.includes(id)))
    .map(({ slug, title }) => ({ href: eventHref(slug), label: title })));
</script>

<svelte:head>
  <title>{event.title} · Discografica Romana</title>
  <meta name="description" content={event.summary} />
</svelte:head>

<header class="dr-wrap opening">
  <a class="dr-back" href="/events">Torna agli eventi</a>
  <div class="opening-grid">
    <div class="opening-copy">
      <p class="dr-kicker">{[labels[status], event.type].filter(Boolean).join(' · ')}</p>
      <h1>{event.title}</h1>
      <p>{networkLabels(event.networks)}</p>
      <dl class="dr-event-facts">
        {#if event.date && status !== 'undated'}
          <div>
            <dt>Data</dt>
            <dd><time datetime={event.date.day}>{formatEventDay(event.date.day)}</time></dd>
          </div>
          {#if event.date.start}
            <div>
              <dt>Orario</dt>
              <dd>
                <time datetime={event.date.start}>{formatEventTime(event.date.start)}</time>{#if event.date.end}–<time datetime={event.date.end}>{event.closesAtMidnight ? '24:00' : formatEventTime(event.date.end)}</time>{/if}
              </dd>
            </div>
          {/if}
        {/if}
        <div>
          <dt>Luogo</dt>
          <dd>{event.venue.name}<br />{#if event.venue.address}{event.venue.address}, {/if}{event.venue.city}</dd>
        </div>
        {#if event.admission}<div><dt>{event.admissionLabel ?? 'Ingresso'}</dt><dd>{event.admission}</dd></div>{/if}
      </dl>
      {#if officialLink}
        <div class="dr-actions"><a class="dr-button dr-button-outline" href={officialLink.href}>{officialLink.label}</a></div>
      {/if}
    </div>
    <div class="opening-cover"><EventCover media={event.cover} /></div>
  </div>
</header>

<div class="dr-wrap dr-page-body">
  <section class="dr-prose">
    <h2>Presentazione</h2>
    <p>{event.summary}</p>
  </section>
  {#each event.presentation ?? [] as block (block.title)}
    <section class="dr-section dr-section-line dr-prose">
      <h2>{block.title}</h2>
      <p>{block.text}</p>
    </section>
  {/each}
  {#if event.participants.length || event.programme?.length}
    <section class="dr-section dr-section-line">
      <h2>Programma e partecipanti</h2>
      {#if event.programme?.length}
        <ul class="dr-bullets dr-spaced">
          {#each event.programme as item (item)}<li>{item}</li>{/each}
        </ul>
      {/if}
      {#if event.participants.length}
      <dl class="dr-event-facts">
        {#each event.participants as participant (participant.name)}
          <div>
            <dt>{participant.role}</dt>
            <dd>
              {#if participant.href}<a class="dr-text-link" href={participant.href}>{participant.name}</a>
              {:else}{participant.name}{/if}
            </dd>
          </div>
        {/each}
      </dl>
      {/if}
    </section>
  {/if}
  {#if event.credits.length}
    <section class="dr-section dr-section-line">
      <h2>Crediti</h2>
      <dl class="dr-event-facts">
        {#each event.credits as credit}
          <div><dt>{credit.role}</dt><dd>{credit.name}</dd></div>
        {/each}
      </dl>
    </section>
  {/if}
  {#if event.documentation?.photos?.length || event.documentation?.videos?.length || article}
    <section class="dr-section dr-section-line">
      <h2>Documentazione</h2>
      {#if event.documentation?.photos?.length}
        <div class="dr-grid dr-grid-two dr-spaced">
          {#each event.documentation.photos as photo}
            <div class:panoramic={photo.ratio === '16/9'}><EventCover media={photo} /></div>
          {/each}
        </div>
      {/if}
      {#if event.documentation?.videos?.length || article}
        <ul class="dr-link-list dr-spaced">
          {#each event.documentation?.videos ?? [] as video (video.href)}
            <li><a href={video.href}>{video.label}</a></li>
          {/each}
          {#if article}<li><a href={'/magazine/' + article.slug}>Leggi il racconto · {article.title}</a></li>{/if}
        </ul>
      {/if}
    </section>
  {/if}
  {#if event.links?.length}
    <div class="dr-section dr-section-line"><RelatedLinks title="Nel sito" links={event.links} /></div>
  {/if}
  {#if related.length || (event.source && event.source.href !== officialLink?.href)}
    <div class="dr-section dr-section-line">
      {#if related.length}<RelatedLinks title="Altri eventi" links={related} />{/if}
      {#if event.source && event.source.href !== officialLink?.href}
        <p class="dr-spaced"><a class="dr-text-link" href={event.source.href}>{event.source.label}</a></p>
      {/if}
    </div>
  {/if}
  <ProposeEvent />
</div>

<style>
  .opening { padding-block: clamp(2.75rem, 7vw, 5.2rem) clamp(2rem, 5vw, 3.5rem); }
  .opening-grid { display: grid; align-items: start; gap: clamp(1.5rem, 5vw, 4rem); margin-top: 1rem; }
  .opening-copy { min-width: 0; }
  h1 { margin-block: .45rem .8rem; font-size: clamp(2.3rem, 5.6vw, 4.9rem); overflow-wrap: anywhere; }
  .opening-cover { width: 100%; max-width: 34rem; }
  .panoramic { grid-column: 1 / -1; }

  @media (min-width: 48rem) {
    .opening-grid { grid-template-columns: minmax(0, 7fr) minmax(0, 6fr); }
  }
</style>
