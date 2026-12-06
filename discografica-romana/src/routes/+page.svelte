<script lang="ts">
  import Hero from '$lib/Hero.svelte';
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { artists } from '$lib/demo/content';
  import { host, productionNetwork } from '$lib/demo/places';
  import { music, productionAreas, project, residencies, vinyl } from '$lib/productions/catalog';
  import { homeStudios } from '$lib/productions/studios';
  import { contactHref } from '$lib/contact/choices';
  import { projectPath } from '$lib/contact/paths';

  const residents = artists.filter((item) => item.relationship === 'Resident');
  const featuredProductions = [music, residencies, vinyl];
  const otherProductions = productionAreas.filter((production) => !featuredProductions.includes(production));
</script>

<svelte:head>
  <title>Discografica Romana · Collettivo musicale indipendente</title>
  <meta name="description" content="Mettiamo in relazione artisti, studi e professionisti per sviluppare, produrre e pubblicare musica indipendente." />
</svelte:head>

<Hero />

<section class="dr-band">
  <div class="dr-wrap dr-section">
    <SectionHeading title="Dall'idea all'uscita." intro="Un unico interlocutore, diverse competenze. Individuiamo insieme le risorse necessarie per dare forma al tuo progetto musicale." />
    <div class="dr-grid">
      <ContentCard title={project.label} summary="Dalla definizione degli obiettivi artistici al coordinamento delle diverse fasi della produzione e della pubblicazione." href={project.href} />
      <div class="dr-grid dr-grid-three">
        {#each featuredProductions as production (production.id)}
          <ContentCard title={production.label} summary={production.preview.summary} href={production.href} />
        {/each}
      </div>
    </div>
    <ul class="dr-resource-list dr-grid dr-grid-three">
      {#each otherProductions as production (production.id)}
        <li><a href={production.href}>{production.label}</a><p>{production.preview.summary}</p></li>
      {/each}
    </ul>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href="/services">Tutte le produzioni</a></div>
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Gli spazi. Le competenze." intro="Ambienti, strumenti e approcci produttivi differenti, da mettere in relazione con le esigenze della tua musica." />
  <div class="dr-grid">
    <article class="dr-panel dr-panel-feature">
      <p class="dr-kicker">Luogo ospitante</p>
      <h3>{host.title}</h3>
      <p>A Formello, gli spazi che ospitano il lavoro di Discografica Romana: sale prova, residenze e registrazione.</p>
      <a class="dr-text-link" href={host.href}>Sito di {host.title}</a>
    </article>
    <div class="dr-grid dr-grid-three">
      {#each homeStudios as studio (studio.id)}
        <article class="dr-panel"><h3>{studio.title}</h3><p>{studio.overview}</p></article>
      {/each}
    </div>
  </div>
  <div class="dr-actions"><a class="dr-button dr-button-outline" href="/studios">Esplora gli studi</a></div>
</section>

<section class="dr-band">
  <div class="dr-wrap dr-section">
    <SectionHeading title="Le competenze in rete." intro="Una rete di realtà indipendenti che mette in relazione la produzione musicale con il mondo dell'immagine, della pubblicazione, della distribuzione e degli eventi." />
    <ul class="dr-resource-list dr-grid dr-grid-three">
      {#each productionNetwork as member (member.title)}
        <li>
          <h3>{#if member.href}<a href={member.href}>{member.title}</a>{:else}{member.title}{/if}</h3>
          <p>{member.summary}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Artisti resident" link={{ href: '/artists', label: 'Tutti gli artisti' }} />
  <div class="dr-grid dr-grid-four">
    {#each residents as artist (artist.slug)}
      <ContentCard title={artist.title} href={'/artists/' + artist.slug} art={artist.art} />
    {/each}
  </div>
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Progetti, ospiti e collaborazioni" link={{ href: '/artists#ospiti', label: 'Ospiti e collaborazioni' }} />
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Dal Magazine" link={{ href: '/magazine', label: 'Vai al Magazine' }} />
</section>

<section class="dr-wrap dr-section dr-section-line">
  <SectionHeading title="Eventi" link={{ href: '/events', label: 'Tutti gli eventi' }} />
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
