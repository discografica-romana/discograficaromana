<script lang="ts">
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { formatDate } from '$lib/demo/content';
  import HomeMedia from './HomeMedia.svelte';
  import { eventPreviews, magazinePreviews, projectPreviews } from './previews';

  const demo = 'Anteprima dimostrativa';
</script>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Progetti, ospiti e collaborazioni" link={{ href: '/artists#ospiti', label: 'Ospiti e collaborazioni' }} />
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
        meta={preview ? [preview.category, preview.format].filter(Boolean).join(' · ') : demo}>
        {#snippet media()}<HomeMedia image={preview?.image} ratio="4/3" />{/snippet}
        {#snippet details()}
          {#if preview}
            {#if preview.byline}<p>{preview.byline}</p>{/if}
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
    {#each eventPreviews as preview}
      <ContentCard title={preview?.title ?? 'Titolo dell’evento'} href={preview?.href}
        meta={preview?.status ?? demo} summary={preview?.summary ?? 'Breve descrizione'}>
        {#snippet media()}<HomeMedia image={preview?.image} ratio="16/9" />{/snippet}
        {#snippet details()}
          {#if preview}<p><time datetime={preview.date}>{formatDate(preview.date)}</time> · {preview.place}</p>
          {:else}<p>Data · Luogo</p>{/if}
        {/snippet}
      </ContentCard>
    {/each}
  </div>
</section>
