<script lang="ts">
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { formatDate } from '$lib/demo/content';
  import EventCover from '$lib/events/EventCover.svelte';
  import { eventHref, publishedEvents } from '$lib/events/catalog';
  import { formatEventDay } from '$lib/events/schedule';
  import HomeMedia from './HomeMedia.svelte';
  import { magazinePreviews, projectPreviews } from './previews';

  const demo = 'Anteprima dimostrativa';
  const eventPreviews = publishedEvents.filter((event) => event.date)
    .sort((a, b) => (b.date?.day ?? '').localeCompare(a.date?.day ?? ''))
    .slice(0, 2);
</script>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Progetti, ospiti e collaborazioni" link={{ href: '/artists', label: 'Scopri gli artisti' }} />
  <div class="dr-grid dr-grid-two">
    {#each projectPreviews as preview}
      <ContentCard title={preview?.title ?? 'Titolo del progetto'} href={preview?.href}
        meta={preview ? undefined : demo} summary={preview?.summary ?? 'Breve descrizione'}>
        {#snippet media()}<HomeMedia image={preview?.image} ratio="16/9" />{/snippet}
        {#snippet details()}
          <p>{preview?.participant ?? 'Artista o realtà coinvolta'} · {preview?.collaboration ?? 'Tipologia di collaborazione'}</p>
        {/snippet}
      </ContentCard>
    {/each}
  </div>
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Dal Magazine" link={{ href: '/magazine', label: 'Vai al Magazine' }} />
  <div class="dr-grid dr-grid-three">
    {#each magazinePreviews as preview}
      <ContentCard title={preview?.title ?? 'Titolo del contenuto'} href={preview?.href}
        meta={preview ? [preview.category, preview.format].filter(Boolean).join(' · ') : demo} summary={preview?.summary}>
        {#snippet media()}<HomeMedia image={preview?.image} ratio="4/3" />{/snippet}
        {#snippet details()}
          {#if preview}
            {#if preview.producers}<p>Prodotto da {preview.producers}</p>{/if}
            {#if preview.date}<p><time datetime={preview.date}>{formatDate(preview.date)}</time></p>{/if}
            {#if preview.platforms}
              <div class="dr-actions">
                {#each preview.platforms as platform (platform.href)}
                  <a class="dr-text-link" href={platform.href}>{platform.label}</a>
                {/each}
              </div>
            {/if}
          {:else}
            <p>Categoria · Formato · Data</p>
          {/if}
        {/snippet}
      </ContentCard>
    {/each}
  </div>
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Eventi" link={{ href: '/events', label: 'Tutti gli eventi' }} />
  <div class="dr-grid dr-grid-two">
    {#each eventPreviews as event (event.slug)}
      <ContentCard title={event.title} href={eventHref(event.slug)} meta={event.type} summary={event.summary}>
        {#snippet media()}
          {#if event.cover}<EventCover media={event.cover} />{:else}<HomeMedia ratio="16/9" />{/if}
        {/snippet}
        {#snippet details()}
          <p>
            {#if event.date}<time datetime={event.date.day}>{formatEventDay(event.date.day)}</time> · {/if}
            {event.venue.name} · {event.venue.city}
          </p>
        {/snippet}
      </ContentCard>
    {/each}
  </div>
</section>
