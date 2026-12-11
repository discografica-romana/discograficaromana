<script lang="ts">
  import Artwork from '$lib/demo/Artwork.svelte';
  import ArtistLinkGroups from '$lib/demo/ArtistLinkGroups.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import ProfileFacts from '$lib/demo/ProfileFacts.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { relationships } from '$lib/demo/content';
  import { profileSecondaryNames, relationshipNames } from '$lib/demo/profiles';

  let { data } = $props();
  let artist = $derived(data.artist);
  const relationship = $derived(artist.relationship ? relationshipNames[artist.relationship] : undefined);
</script>

<PageIntro title={artist.title} intro={artist.summary} introDetails={profileSecondaryNames(artist)} context={artist.demo ? relationship + ' · Profilo dimostrativo' : relationship} back={{ href: '/artists', label: 'Tutti gli artisti' }} />

<div class="dr-wrap dr-page-body">
  {#if artist.roles?.length}
    <ProfileFacts profile={artist} showNames={false} showOrganizations={false} />
  {/if}
  {#if artist.art || artist.bio || artist.demo}
    <div class="dr-detail-grid">
      {#if artist.art}<div class="dr-detail-art"><Artwork variant={artist.art} /></div>{/if}
      <div class="dr-prose dr-detail-copy">
        {#if artist.bio}<section><h2>Presentazione</h2><p>{artist.bio}</p></section>{/if}
        {#if artist.demo && artist.relationship && artist.relationship !== 'collective-artist'}<section><h2>Relazione con DR</h2><p>{relationships[artist.relationship]}</p></section>{/if}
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
    {#if artist.artistLinks}
      <div class="artist-links"><ArtistLinkGroups links={artist.artistLinks} artistName={artist.title} heading="h2" /></div>
    {:else if artist.links?.length || artist.demo}
      <RelatedLinks title="Collegamenti ufficiali" links={artist.links ?? []} empty="I collegamenti saranno aggiunti quando confermati." />
    {/if}
  </div>
</div>

<style>
  .artist-links { grid-column: 1 / -1; }
</style>
