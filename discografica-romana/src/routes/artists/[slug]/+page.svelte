<script lang="ts">
  import Artwork from '$lib/demo/Artwork.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { relationships } from '$lib/demo/content';

  let { data } = $props();
  let artist = $derived(data.artist);
</script>

<PageIntro title={artist.title} intro={artist.summary} context={artist.demo ? artist.relationship + ' · Profilo dimostrativo' : artist.relationship} back={{ href: '/artists', label: 'Tutti gli artisti' }} />

<div class="dr-wrap dr-page-body">
  {#if artist.art || artist.bio || artist.demo}
    <div class="dr-detail-grid">
      {#if artist.art}<div class="dr-detail-art"><Artwork variant={artist.art} /></div>{/if}
      <div class="dr-prose dr-detail-copy">
        {#if artist.bio}<section><h2>Presentazione</h2><p>{artist.bio}</p></section>{/if}
        {#if artist.demo}<section><h2>Relazione con DR</h2><p>{relationships[artist.relationship]}</p></section>{/if}
      </div>
    </div>
  {/if}
  {#if artist.project}
    <section class="dr-section dr-section-line dr-content-split">
      <h2>Progetti e uscite</h2>
      <article class="dr-panel"><h3>{artist.project.title}</h3><p>{artist.project.text}</p></article>
    </section>
  {/if}
  <div class="dr-grid dr-grid-two dr-section-line dr-detail-links">
    {#if data.related.length || artist.demo}<RelatedLinks title="Articoli collegati" links={data.related} empty="Nessun articolo collegato." />{/if}
    <RelatedLinks title="Collegamenti ufficiali" links={artist.links ?? []} empty="I collegamenti saranno aggiunti quando confermati." />
  </div>
</div>
