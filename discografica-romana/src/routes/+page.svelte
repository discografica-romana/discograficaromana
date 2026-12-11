<script lang="ts">
  import Hero from '$lib/Hero.svelte';
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import ProfileFacts from '$lib/demo/ProfileFacts.svelte';
  import { artistProfiles } from '$lib/demo/profiles';
  import { host, productionNetwork, scenography } from '$lib/demo/places';
  import EditorialPreviews from '$lib/home/EditorialPreviews.svelte';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { productionPhotos, studioPhotos } from '$lib/home/media';
  import { music, productionAreas, project, residencies, vinyl } from '$lib/productions/catalog';
  import { homeStudios } from '$lib/productions/studios';
  import { otherProductionSpaces, spaceHref } from '$lib/spaces/production-spaces';
  import { publicContactHref } from '$lib/contact/public/entry';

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
      <ContentCard title={project.label} summary="Dalla definizione degli obiettivi artistici al coordinamento delle diverse fasi della produzione e della pubblicazione." href={project.href} action="Scopri di più">
        {#snippet media()}<HomeMedia image={productionPhotos[project.id] ?? project.heroPhoto} ratio="16/9" />{/snippet}
      </ContentCard>
      <div class="dr-grid dr-grid-three">
        {#each featuredProductions as production (production.id)}
          <ContentCard title={production.label} summary={production.preview.summary} href={production.href} action="Scopri di più">
            {#snippet media()}<HomeMedia image={productionPhotos[production.id] ?? production.preview.photo} ratio="4/3" />{/snippet}
          </ContentCard>
        {/each}
      </div>
    </div>
    <ul class="dr-resource-list dr-grid dr-grid-three">
      {#each otherProductions as production (production.id)}
        <li>
          <strong>{production.label}</strong>
          <p>{production.preview.summary}</p>
          <a href={production.href} aria-label={'Scopri di più — ' + production.label}>Scopri di più</a>
        </li>
      {/each}
    </ul>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href="/services">Tutte le produzioni</a></div>
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Gli spazi. Le competenze." intro="Ambienti, strumenti e approcci produttivi differenti, da mettere in relazione con le esigenze della tua musica." />
  <div class="dr-grid">
    <article class="dr-panel dr-panel-feature">
      <HomeMedia image={host.photo} ratio="21/9" />
      <div class="studio-copy">
        <p class="dr-kicker">Luogo ospitante</p>
        <h3>{host.title}</h3>
        <p>A Formello, gli spazi che ospitano il lavoro di Discografica Romana: sale prova, residenze e registrazione.</p>
        <a class="dr-text-link" href={host.href}>Sito di {host.title}</a>
      </div>
    </article>
    <h3>Studi di produzione musicale</h3>
    <div class="dr-grid dr-grid-three">
      {#each homeStudios as studio (studio.id)}
        <article class="dr-panel">
          <HomeMedia image={studioPhotos[studio.id]} ratio="4/3" />
          <div class="studio-copy"><h4>{studio.title}</h4><p>{studio.overview}</p></div>
        </article>
      {/each}
    </div>
    <h3>Altri spazi produttivi</h3>
    <div class="dr-grid dr-grid-three">
      {#each otherProductionSpaces as space (space.id)}
        <article class="dr-panel">
          <HomeMedia image={space.homePhoto} ratio="16/9" />
          <div class="studio-copy">
            <h4><a class="dr-text-link" href={spaceHref(space)}>{space.title}</a></h4>
            <p>{space.summary}</p>
          </div>
        </article>
      {/each}
    </div>
  </div>
  <div class="dr-actions"><a class="dr-button dr-button-outline" href="/studios#muziki-factory">Esplora gli spazi</a></div>
</section>

<section class="dr-band">
  <div class="dr-wrap dr-section">
    <SectionHeading title="Le competenze in rete." intro="Una rete di realtà indipendenti che mette in relazione la produzione musicale con il mondo dell'immagine, della pubblicazione, della distribuzione e degli eventi." />
    <ul class="dr-resource-list dr-grid dr-grid-three">
      {#each productionNetwork as member (member.id)}
        <li>
          {#if member.logo}<img class="network-logo" src={member.logo} alt="" loading="lazy" />{/if}
          <h3>{#if member.href}<a href={member.href}>{member.title}</a>{:else}{member.title}{/if}</h3>
          {#if member.activity}<p>{member.activity}</p>{/if}
          <p>{member.summary}</p>
        </li>
      {/each}
      <li><h3>{scenography.title}</h3><p>{scenography.summary}</p></li>
    </ul>
  </div>
</section>

<section class="dr-wrap dr-section">
  <SectionHeading title="Artisti" link={{ href: '/artists', label: 'Tutti gli artisti' }} />
  <div class="dr-grid artist-grid">
    {#each artistProfiles as artist (artist.slug)}
      <article>
        <HomeMedia image={artist.photo} ratio="3/4" />
        <h3 class="artist-name">{artist.title}</h3>
        <ProfileFacts profile={artist} showRelationship compact showNames={false} />
        <a class="dr-text-link" href={'/artists/' + artist.slug} aria-label={'Profilo di ' + artist.title}>Profilo</a>
        <a class="dr-text-link" href={artist.artistLinks.instagram} aria-label={'Instagram — ' + artist.title}>Instagram</a>
      </article>
    {/each}
  </div>
</section>

<EditorialPreviews />

<section class="dr-wrap dr-section dr-section-line">
  <div class="dr-callout">
    <div>
      <h2>Hai un progetto in mente?</h2>
      <p>Scegli il percorso di contatto più adatto alla tua idea.</p>
    </div>
    <a class="dr-button dr-button-primary" href={publicContactHref('progetto-musicale')}>Raccontaci il tuo progetto</a>
  </div>
</section>

<style>
  .artist-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }
  .artist-name { margin-top: .75rem; }
  .artist-grid a { display: block; width: fit-content; margin-top: .4rem; }
  @media (max-width: 42rem) {
    .artist-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 22rem) {
    .artist-grid { grid-template-columns: minmax(0, 1fr); }
  }
  .studio-copy { margin-top: 1rem; }
  .studio-copy h4 { margin: 0; font-size: clamp(1.15rem, 1.8vw, 1.5rem); font-weight: 400; line-height: 1.08; }
  .studio-copy h4 a { margin-top: 0; }
  .network-logo {
    display: block;
    max-width: min(100%, 10rem);
    max-height: 3rem;
    object-fit: contain;
    margin-bottom: .75rem;
  }
</style>
