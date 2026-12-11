<script lang="ts">
  import { aboutPhotos } from '$lib/about/media';
  import { publicContactHref } from '$lib/contact/public/entry';
  import NetworkCards from '$lib/demo/NetworkCards.svelte';
  import ProfileFacts from '$lib/demo/ProfileFacts.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { host } from '$lib/demo/places';
  import { collectiveProfiles } from '$lib/demo/profiles';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { memoriter } from '$lib/home/previews';
  import { productionSpaceDetails, spaceHref } from '$lib/spaces/production-spaces';

  const introduction = 'Discografica Romana è un collettivo musicale indipendente che mette in relazione artisti, studi e professionisti.';
</script>

<svelte:head>
  <title>La discografica · Discografica Romana</title>
  <meta name="description" content={introduction} />
</svelte:head>

<div class="dr-wrap dr-page-body">
  <section aria-labelledby="about-title">
    <header class="dr-intro">
      <h1 id="about-title">La discografica</h1>
      <h2>Prima il collettivo, poi il nome.</h2>
      <div class="dr-prose">
        <p>{introduction}</p>
        <p>Nasce dall'esigenza di condividere spazi, strumenti, esperienze e competenze, creando le condizioni per sperimentare, sviluppare e realizzare progetti musicali.</p>
      </div>
    </header>
    <HomeMedia image={aboutPhotos.collective} ratio="21/9" />
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Perché esistiamo</h2>
    <div class="dr-grid">
      <div class="dr-prose">
        <h3>Missione</h3>
        <p>Aprire agli artisti spazi, strumenti e competenze per sperimentare, produrre e pubblicare attraverso un processo trasparente.</p>
      </div>
      <div class="dr-prose">
        <h3>Visione</h3>
        <p>Contribuire a fare di Roma un centro di sperimentazione sonora in cui la produzione musicale indipendente sia sostenibile e condivisa.</p>
      </div>
    </div>
  </section>

  <section class="dr-section dr-section-line">
    <div class="dr-content-split">
      <h2>Indipendenti, insieme</h2>
      <div class="dr-prose">
        <p>Discografica Romana è uno spazio di incontro tra identità artistiche e professionali differenti.</p>
        <p>Le persone e le realtà che ne fanno parte mantengono la propria autonomia, condividendo competenze, risorse, esperienze e decisioni.</p>
        <p>Gli artisti attraversano questo spazio portando con sé la propria storia, le proprie collaborazioni e i propri percorsi discografici. La relazione con Discografica Romana non sostituisce le realtà con cui già lavorano, ma apre ulteriori possibilità di ricerca, sperimentazione e produzione.</p>
        <p>Crediamo che l'indipendenza non significhi necessariamente lavorare da soli, ma poter scegliere con chi e come costruire il proprio percorso.</p>
      </div>
    </div>
    <div class="dr-spaced"><HomeMedia image={aboutPhotos['creative-work']} ratio="16/9" /></div>
  </section>

  <section class="dr-section dr-section-line">
    <SectionHeading title="Come lavoriamo" />
    <ul class="dr-resource-list dr-grid dr-grid-three">
      <li><h3>Ascoltiamo</h3><p>Partiamo dall'identità artistica, dallo stato del progetto e dalle esigenze di chi ci contatta.</p></li>
      <li><h3>Definiamo</h3><p>Individuiamo insieme gli obiettivi, le attività, le risorse e i professionisti da coinvolgere.</p></li>
      <li><h3>Realizziamo</h3><p>Costruiamo il percorso condividendo responsabilità, passaggi e scelte produttive.</p></li>
    </ul>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href="/services">Esplora le produzioni</a></div>
  </section>

  <section id="chi-fa-parte-di-dr" class="dr-section dr-section-line">
    <SectionHeading title="Chi fa parte di DR" intro="Discografica Romana prende forma attraverso le persone e i progetti artistici che ne fanno parte. Musicisti, produttori, tecnici e professionisti condividono esperienze e competenze, mantenendo ciascuno la propria identità e autonomia." />
    <div class="dr-grid profiles">
      {#each collectiveProfiles as profile (profile.slug)}
        <article id={profile.slug}>
          <div class="profile-photo">
            <HomeMedia image={profile.photo} ratio="3/4" />
            {#if profile.kind === 'artist-project'}<span class="artist-badge">ARTIST</span>{/if}
          </div>
          <h3>{profile.title}</h3>
          <ProfileFacts {profile} showRelationship />
          {#if 'artistLinks' in profile}
            <a class="dr-text-link" href={'/artists/' + profile.slug} aria-label={'Profilo di ' + profile.title}>Profilo</a>
            <a class="dr-text-link" href={profile.artistLinks.instagram} aria-label={'Instagram — ' + profile.title}>Instagram</a>
          {/if}
          {#each profile.links ?? [] as link (link.href)}
            <a class="dr-text-link" href={link.href} aria-label={link.label + ' — ' + profile.title}>{link.label}</a>
          {/each}
          {#each productionSpaceDetails.filter((space) => space.people.includes(profile.slug)) as space (space.id)}
            <a class="dr-text-link" href={spaceHref(space)}>{space.title}</a>
          {/each}
        </article>
      {/each}
    </div>
  </section>

  <section id="rete" class="dr-section dr-section-line">
    <SectionHeading title="Il luogo e la rete" />
    <div class="dr-prose">
      <h3>Da Formello a Roma.</h3>
      <p>Gli spazi di Muziki Factory ospitano il lavoro del collettivo. Da qui si sviluppa una rete di studi, professionisti e realtà indipendenti che mette in relazione la musica con la produzione audiovisiva, il design, la produzione discografica, l'editoria musicale, il teatro e gli eventi.</p>
      <ul class="dr-bullets">
        {#each productionSpaceDetails as space (space.id)}
          <li><a class="dr-text-link" href={spaceHref(space)}>{space.title}</a></li>
        {/each}
      </ul>
    </div>
    <div class="dr-spaced"><HomeMedia image={host.photo} ratio="21/9" /></div>
    <div class="dr-spaced"><NetworkCards /></div>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href="/studios#muziki-factory">Conosci gli spazi</a></div>
  </section>

  <section class="dr-section dr-section-line">
    <SectionHeading title="Oltre la produzione" />
    <div class="dr-prose">
      <p>La musica è anche un'occasione di incontro, confronto e conoscenza.</p>
      <p>Attraverso i percorsi degli artisti, le collaborazioni, gli eventi e progetti editoriali come Memoriter, vogliamo raccontare ciò che accade dentro e intorno al processo creativo.</p>
    </div>
    <div class="dr-spaced dr-grid dr-grid-two">
      <div>
        <HomeMedia image={memoriter.image} ratio="4/3" />
        <h3 class="media-title">{memoriter.title}</h3>
        <p>{memoriter.format} prodotto da {memoriter.producers}</p>
        <ul class="platforms">
          {#each memoriter.platforms as platform (platform.href)}
            <li><a class="dr-text-link" href={platform.href} aria-label={memoriter.title + ' su ' + platform.label}>{platform.label}</a></li>
          {/each}
        </ul>
      </div>
      <div>
        <HomeMedia image={aboutPhotos.events} ratio="4/3" />
        <h3 class="media-title">Incontri ed eventi</h3>
      </div>
    </div>
    <div class="dr-actions">
      <a class="dr-button dr-button-outline" href="/artists">Conosci gli artisti</a>
      <a class="dr-button dr-button-outline" href="/magazine">Esplora il Magazine</a>
      <a class="dr-button dr-button-outline" href="/events">Scopri gli eventi</a>
    </div>
  </section>

  <section class="dr-section dr-section-line">
    <SectionHeading title="Costruiamo qualcosa insieme" />
    <div class="dr-grid dr-grid-two">
      <article class="dr-panel">
        <h3>Hai un progetto musicale?</h3>
        <p>Raccontaci la tua idea e scopriamo come svilupparla.</p>
        <div class="dr-actions"><a class="dr-button dr-button-primary" href={publicContactHref('progetto-musicale')}>Raccontaci il tuo progetto</a></div>
      </article>
      <article class="dr-panel">
        <h3>Vuoi collaborare con noi?</h3>
        <p>Presentaci il tuo lavoro e le tue competenze.</p>
        <div class="dr-actions"><a class="dr-button dr-button-primary" href={publicContactHref('collaborazione')}>Presentati</a></div>
      </article>
    </div>
  </section>
</div>

<style>
  .profile-photo { position: relative; }
  .artist-badge {
    position: absolute;
    inset: .5rem auto auto .5rem;
    padding: .2rem .45rem;
    background: var(--accent);
    color: #000;
    font-size: .85rem;
    font-weight: 700;
    line-height: 1;
  }
  .profiles {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    row-gap: 2rem;
  }
  .profiles h3, .media-title { margin-top: .75rem; }
  .profiles a { display: block; width: fit-content; margin-top: .4rem; }
  .platforms { display: flex; flex-wrap: wrap; gap: .4rem 1rem; padding: 0; list-style: none; }
  .dr-panel .dr-actions { margin-top: .75rem; }
  .dr-panel .dr-actions a { display: inline-flex; margin-top: 0; }

  @media (max-width: 42rem) {
    .profiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 22rem) {
    .profiles { grid-template-columns: minmax(0, 1fr); }
  }
</style>
