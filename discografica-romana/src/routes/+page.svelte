<script lang="ts">
  import Hero from '$lib/Hero.svelte';
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import NetworkCards from '$lib/demo/NetworkCards.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { articles, artists, events } from '$lib/demo/content';
  import { audiovisual, music, vinyl } from '$lib/productions/catalog';
  import { contactHref } from '$lib/contact/choices';
  import { projectPath } from '$lib/contact/paths';

  const residents = artists.filter((item) => item.relationship === 'Resident');
  const guests = artists.filter((item) => item.relationship !== 'Resident');
  const highlights = articles.filter((item) => ['Dentro DR', 'Gear', 'Uscite'].includes(item.category));
  const featuredServices = [music, vinyl, audiovisual];
</script>

<svelte:head>
  <title>Discografica Romana · Collettivo musicale indipendente</title>
  <meta name="description" content="Artisti, spazi e competenze per fare musica insieme, dalla prima idea alla pubblicazione." />
</svelte:head>

<Hero />

<section class="dr-wrap dr-section">
  <SectionHeading title="Artisti resident" intro="Quattro profili dimostrativi raccontano modi diversi di lavorare con il collettivo." link={{ href: '/artists', label: 'Tutti gli artisti' }} />
  <div class="dr-grid dr-grid-four">
    {#each residents as artist (artist.slug)}
      <ContentCard title={artist.title} summary={artist.summary} href={'/artists/' + artist.slug} art={artist.art} />
    {/each}
  </div>
</section>

<section class="dr-band">
  <div class="dr-wrap dr-section">
    <SectionHeading title="Dall’idea all’uscita" intro="Tempo di lavoro, strumenti e competenze per sviluppare un progetto." link={{ href: '/services', label: 'Tutte le produzioni' }} />
    <div class="dr-grid dr-grid-four">
      <ContentCard title="Residenze" summary="Un periodo di lavoro condiviso, con un obiettivo da mettere a fuoco." href="/residencies" />
      {#each featuredServices as service (service.id)}
        <ContentCard title={service.label} summary={service.preview.summary} href={service.href} />
      {/each}
    </div>
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Ospiti e collaborazioni" intro="Esempi di come può prendere forma un incontro con DR." link={{ href: '/artists#ospiti', label: 'Ospiti e collaborazioni' }} />
  <div class="dr-grid dr-grid-two">
    {#each guests as artist (artist.slug)}
      <ContentCard title={artist.title} summary={artist.summary} href={'/artists/' + artist.slug} meta={artist.relationship} />
    {/each}
  </div>
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Dal Magazine" intro="Storie di studio, attrezzature e uscite. Una selezione dimostrativa." link={{ href: '/magazine', label: 'Vai al Magazine' }} />
  <div class="dr-grid dr-grid-three">
    {#each highlights as article (article.slug)}
      <ContentCard title={article.title} summary={article.summary} href={'/magazine/' + article.slug} meta={article.category} art={article.art} />
    {/each}
  </div>
</section>

<section class="dr-band">
  <div class="dr-wrap dr-section">
    <SectionHeading title="Muziki Factory e la rete" link={{ href: '/about#rete', label: 'Il luogo e la rete' }} />
    <NetworkCards />
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Eventi" intro="Esempi di schede per proposte e archivio." link={{ href: '/events', label: 'Tutti gli eventi' }} />
  <div class="dr-grid dr-grid-two">
    {#each events as event (event.slug)}
      <ContentCard title={event.title} summary={event.summary} href={'/events/' + event.slug} meta={event.status} />
    {/each}
  </div>
</section>

<section class="dr-wrap dr-section dr-section-line">
  <div class="dr-callout">
    <div>
      <h2>Hai un progetto in mente?</h2>
      <p>Scegli il percorso di contatto più adatto alla tua idea.</p>
    </div>
    <a class="dr-button dr-button-primary" href={contactHref(projectPath.id)}>{projectPath.access}</a>
  </div>
</section>
