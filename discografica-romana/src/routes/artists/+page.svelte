<script lang="ts">
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { artists } from '$lib/demo/content';

  const residents = artists.filter((artist) => artist.relationship === 'resident');
  const otherArtists = artists.filter((artist) => !artist.relationship);
  const guestGroups = [
    { title: 'Ospiti in residenza', artists: artists.filter((artist) => artist.relationship === 'residency-guest') },
    { title: 'Altre collaborazioni', artists: artists.filter((artist) => artist.relationship === 'collaboration') }
  ];
</script>

<PageIntro title="Artisti" intro="Percorsi continuativi, periodi in studio e collaborazioni di progetto." />

<div class="dr-wrap dr-page-body">
  <section>
    <SectionHeading title="Resident" intro="Chi porta avanti un percorso di ricerca e produzione con il collettivo." />
    <div class="dr-grid dr-grid-four">
      {#each residents as artist (artist.slug)}
        <ContentCard title={artist.title} summary={artist.summary} href={'/artists/' + artist.slug} art={artist.art} />
      {/each}
    </div>
  </section>

  {#if otherArtists.length}
    <section class="dr-section dr-section-line">
      <SectionHeading title="Altri profili" />
      <ul class="dr-resource-list">
        {#each otherArtists as artist (artist.slug)}
          <li><a href={'/artists/' + artist.slug}>{artist.title}</a></li>
        {/each}
      </ul>
    </section>
  {/if}

  <section id="ospiti" class="dr-section dr-section-line">
    <SectionHeading title="Ospiti e collaborazioni" />
    <div class="dr-grid dr-grid-two dr-guest-groups">
      {#each guestGroups as group (group.title)}
        <section>
          <h3>{group.title}</h3>
          <ul class="dr-resource-list">
            {#each group.artists as artist (artist.slug)}
              <li>
                <a href={'/artists/' + artist.slug}>{artist.title}</a>
                {#if artist.demo}<p>Profilo dimostrativo</p>{/if}
                {#if artist.summary}<p>{artist.summary}</p>{/if}
              </li>
            {/each}
          </ul>
        </section>
      {/each}
    </div>
  </section>
</div>
