<script lang="ts">
  import { ctrlZ, host, mzk, replayFilmmaker, scenography, spaceCadets, vinylManufacturer } from '$lib/demo/places';
  import { artistProfiles, collectiveProfiles, organizationText, profileTitle, roleNames, type CollectiveProfile } from '$lib/demo/profiles';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { spaceHref, technicalArea, videoDesign } from '$lib/spaces/production-spaces';
  import type { ProductionId } from './catalog';
  import { enisslab, musicStudios, type MusicStudioId } from './studios';

  let { area, preferStudio }: { area: ProductionId; preferStudio: (id: MusicStudioId) => void } = $props();

  const studioDescriptions: Record<MusicStudioId, string> = {
    'bimbo-records': 'Mix e mastering, banco analogico, risorse strumentali, lavorazioni su nastro e Dolby Atmos.',
    enisslab: enisslab.overview + ' Lo studio si occupa anche di ricerca attraverso la sintesi sonora.',
    'quiet-chaos': 'Arrangiamento, sound design, sperimentazione, costruzione di progetti, mix e mastering.'
  };
  const labelArtists = artistProfiles.filter((artist) => artist.affiliations?.some(({ label }) => label === mzk.id));
  const audiovisualPeople = collectiveProfiles.filter(({ slug }) => videoDesign.people.includes(slug));
  const eventPeople = collectiveProfiles.filter(({ slug }) => slug === 'michael-tonanzi');
  const scenographyPeople = collectiveProfiles.filter(({ slug }) => scenography.people.includes(slug));
  const vinylPeople = collectiveProfiles.filter(({ slug }) => ['andrea-ferrari', 'micol-salomone'].includes(slug));
  const projectMentors = artistProfiles.filter(({ slug }) => slug === 'neel');
</script>

{#snippet personLinks(person: CollectiveProfile)}
  <a class="dr-text-link" href={'/about#' + person.slug}>{profileTitle(person)}</a>
  {#if 'artistLinks' in person}
    <a class="dr-text-link artist-link" href={'/artists/' + person.slug} aria-label={'Profilo artista di ' + person.title}>Profilo artista</a>
  {/if}
{/snippet}

<section class="dr-section dr-section-line">
  <h2>{area === 'produzione' ? 'Chi può seguire il progetto' : 'Realtà e competenze coinvolgibili'}</h2>
  {#if area === 'produzione'}
    <p class="dr-prose dr-spaced">Più studi possono intervenire sullo stesso progetto con competenze, strumenti e modalità di lavoro differenti. Puoi indicare una preferenza oppure valutare insieme a noi le alternative.</p>
    <ul class="studio-list dr-grid dr-grid-three dr-spaced">
      {#each musicStudios as studio (studio.id)}
        <li class="dr-panel">
          <HomeMedia image={studio.photo} ratio="4/3" />
          <h3>{studio.title}</h3>
          <p>{studioDescriptions[studio.id]}</p>
          <ul class="people">
            {#each collectiveProfiles as person (person.slug)}
              {@const affiliation = person.organizations?.find(({ organization }) => organization.id === studio.id)}
              {#if affiliation}
                <li>
                  {@render personLinks(person)}
                  <p>{organizationText(affiliation)}</p>
                </li>
              {/if}
            {/each}
          </ul>
          <button type="button" class="dr-button dr-button-outline" onclick={() => preferStudio(studio.id)}
            aria-label={'Preferisco questo studio: ' + studio.title}>Preferisco questo studio</button>
        </li>
      {/each}
    </ul>
    <div class="dr-actions"><a class="dr-text-link" href="/studios#studi-di-produzione">Esplora gli studi</a></div>
  {:else}
    <div class="dr-prose dr-spaced network">
      {#if area === 'residenza'}
        <h3><a class="dr-text-link" href={host.href}>{host.title}</a></h3>
        <p>{host.summary} Le professionalità del collettivo possono contribuire alle attività tecniche e artistiche della residenza.</p>
      {:else if area === 'vinile'}
        <ul class="dr-bullets">
          <li><a class="dr-text-link" href={vinylManufacturer.href}>{vinylManufacturer.title}</a> — produzione del supporto fisico.</li>
          {#each vinylPeople as person (person.slug)}
            {@const affiliation = person.organizations?.find(({ organization }) => organization.id === vinylManufacturer.id)}
            <li>
              {@render personLinks(person)}
              — {affiliation ? organizationText(affiliation) : 'Visual design e grafica'}.
            </li>
          {/each}
          <li><a class="dr-text-link" href="/studios#studi-di-produzione">Studi del collettivo</a> — eventuali lavorazioni audio.</li>
          <li><a class="dr-text-link" href="/about#rete">{spaceCadets.title}</a> — distribuzione fisica.</li>
          <li>Fornitori della rete — cartotecnica, tipografia e confezione.</li>
        </ul>
        <p><a class="dr-text-link" href="/studios#afg">Conosci AFG</a></p>
        <p>Per le grafiche dell'edizione, esplora lo <a class="dr-text-link" href={spaceHref(videoDesign)}>{videoDesign.title}</a>.</p>
      {:else if area === 'audiovisivo'}
        <h3><a class="dr-text-link" href="/about#rete">{replayFilmmaker.title}</a></h3>
        <p>Fotografia e filmmaking, live session e videoclip.</p>
        <p>Nello <a class="dr-text-link" href={spaceHref(videoDesign)}>{videoDesign.title}</a> si incontrano le competenze di Replay Filmmaker e di Micol Salomone. Jacopo Mancini e Micol Salomone collaborano nella produzione audiovisiva e nella comunicazione visiva.</p>
        <ul class="dr-bullets">
          {#each audiovisualPeople as person (person.slug)}
            <li>
              {@render personLinks(person)}
              — {person.roles.map((role) => roleNames[role]).join(', ')}.
              {#if person.skills}{person.skills.join(', ')}.{/if}
              {#each person.organizations ?? [] as affiliation (affiliation.organization.id)}
                {organizationText(affiliation)}.
              {/each}
            </li>
          {/each}
        </ul>
        <p>L'<a class="dr-text-link" href={spaceHref(technicalArea)}>{technicalArea.title}</a> può accogliere shooting, live session e podcast.</p>
      {:else if area === 'uscita'}
        <h3><a class="dr-text-link" href="/about#rete">{mzk.title}</a></h3>
        <p>{mzk.summary} Fondata da <a class="dr-text-link" href="/about#marco-gargani">Marco Gargani</a>, opera all'interno di Discografica Romana con la propria identità e i propri progetti artistici. Le collaborazioni si valutano caso per caso. È possibile lavorare con il collettivo anche senza un accordo con {mzk.title}.</p>
        <ul class="dr-bullets" aria-label={'Artisti affiliati a ' + mzk.title}>
          {#each labelArtists as artist (artist.slug)}
            <li><a class="dr-text-link" href={'/artists/' + artist.slug}>{artist.title}</a></li>
          {/each}
        </ul>
        <h3><a class="dr-text-link" href="/about#rete">{spaceCadets.title}</a></h3>
        <p>{spaceCadets.activity}. {spaceCadets.summary}</p>
        <p>Per i materiali visivi dell'uscita, esplora lo <a class="dr-text-link" href={spaceHref(videoDesign)}>{videoDesign.title}</a>.</p>
      {:else if area === 'evento'}
        <h3><a class="dr-text-link" href="/about#rete">{ctrlZ.title}</a></h3>
        <p>{ctrlZ.summary} La rete può coinvolgere competenze tecniche e audiovisive per la produzione e la documentazione dell'evento.</p>
        <p>L'<a class="dr-text-link" href={spaceHref(technicalArea)}>{technicalArea.title}</a> può accogliere attività teatrali, eventi e performance.</p>
        <ul class="dr-bullets">
          {#each eventPeople as person (person.slug)}
            {@const affiliation = person.organizations?.find(({ organization }) => organization.id === ctrlZ.id)}
            <li>
              {@render personLinks(person)}
              — {affiliation ? organizationText(affiliation) : person.roles.map((role) => roleNames[role]).join(', ')}.
            </li>
          {/each}
        </ul>
        <a class="dr-text-link" href="/events">Scopri gli eventi</a>
      {:else}
        <p>Il team di Discografica Romana individua con te le competenze da coinvolgere in base al progetto. Il percorso parte dalle tue esigenze artistiche e tiene conto delle collaborazioni che hai già avviato.</p>
        <p>Le produzioni sono aperte anche a chi lavora fuori dal collettivo. Puoi richiederle indipendentemente da una residenza o da un accordo con {mzk.title}.</p>
        <a class="dr-text-link" href="/about#chi-fa-parte-di-dr">Chi fa parte di DR</a>
        {#each projectMentors as artist (artist.slug)}
          <h3><a class="dr-text-link" href={'/artists/' + artist.slug}>{artist.title}</a></h3>
          <ul class="dr-bullets">
            {#each artist.activities ?? [] as activity (activity)}
              <li>{activity}</li>
            {/each}
          </ul>
        {/each}
      {/if}
      {#if area === 'audiovisivo' || area === 'evento' || area === 'progetto-musicale'}
        <h3>{scenography.title}</h3>
        <p>{scenography.summary}</p>
        <ul class="dr-bullets" aria-label="Referenti per falegnameria e scenografia">
          {#each scenographyPeople as person (person.slug)}
            <li>{@render personLinks(person)}{#if person.roles.length} — {person.roles.map((role) => roleNames[role]).join(', ')}{/if}</li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
</section>

<style>
  .studio-list, .people { list-style: none; padding: 0; }
  .studio-list > li { display: flex; flex-direction: column; min-width: 0; }
  .studio-list h3 { margin-top: .75rem; }
  .studio-list button { align-self: flex-start; margin-top: auto; }
  .people { display: grid; gap: .55rem; margin-block: 1rem; }
  .people p { color: var(--dr-soft); }
  .artist-link { margin-inline-start: .5rem; }
  .network h3 + p { margin-top: .25rem; }
</style>
