<script lang="ts">
  import ArtistLinkGroups from '$lib/demo/ArtistLinkGroups.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import ProfileFacts from '$lib/demo/ProfileFacts.svelte';
  import { artistProfiles } from '$lib/demo/profiles';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
</script>

<PageIntro title="Artisti" />

<div id="ospiti" class="dr-wrap dr-page-body artist-list">
  <div class="dr-prose">
    <p>Discografica Romana è uno spazio attraversato da artisti e progetti musicali differenti, ciascuno con la propria identità, le proprie collaborazioni e il proprio percorso discografico.</p>
    <p>Gli artisti resident sviluppano una relazione continuativa con gli spazi e le attività del collettivo, attraverso occasioni di ricerca, sperimentazione e produzione.</p>
    <p>Questa relazione rispetta l'autonomia artistica e le appartenenze professionali e discografiche di ciascun progetto, senza implicare di per sé rapporti di rappresentanza o vincoli di esclusività.</p>
  </div>
  {#each artistProfiles as artist (artist.slug)}
    <article class="artist-feature dr-section-line">
      <HomeMedia image={artist.photo} ratio="3/4" />
      <div>
        <h2>{artist.title}</h2>
        <ProfileFacts profile={artist} showRelationship compact />
        {#if artist.summary}<p class="dr-prose">{artist.summary}</p>{/if}
        <ArtistLinkGroups links={artist.artistLinks} artistName={artist.title} />
        <div class="dr-actions">
          <a class="dr-button dr-button-outline" href={'/artists/' + artist.slug} aria-label={'Profilo artista — ' + artist.title}>Profilo artista</a>
        </div>
      </div>
    </article>
  {/each}
</div>

<style>
  .artist-list { display: grid; gap: clamp(2rem, 5vw, 4rem); }
  .artist-feature {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 1.5rem clamp(2rem, 5vw, 4rem);
    align-items: start;
    padding-top: clamp(1.5rem, 4vw, 3rem);
  }
  .artist-feature h2 { overflow-wrap: anywhere; }
  .artist-feature .dr-prose { margin-bottom: 1rem; }
  @media (max-width: 42rem) {
    .artist-feature { grid-template-columns: minmax(0, 1fr); }
  }
</style>
