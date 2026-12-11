<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { host, spaceCadets, vinylManufacturer } from '$lib/demo/places';
  import { collectiveProfiles, profileTitle } from '$lib/demo/profiles';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { studioPhotos } from '$lib/home/media';
  import { music, productionById, residencies, vinyl } from '$lib/productions/catalog';
  import { residencySpaces } from '$lib/productions/studios';
  import { afgFounders, equipment, productionStudios, spacesPhotos } from '$lib/spaces/content';
  import { productionSpaceDetails, videoDesign } from '$lib/spaces/production-spaces';
  import { publicContactHref } from '$lib/contact/public/entry';
</script>

<PageIntro title="Spazi" intro="Luoghi, strumenti e infrastrutture in cui le idee musicali prendono forma."
  introDetails={['Discografica Romana mette in relazione ambienti di lavoro, studi e realtà produttive differenti, creando le condizioni per sperimentare, produrre e realizzare progetti musicali.']} />

<div class="dr-wrap dr-page-body">
  <HomeMedia image={spacesPhotos.panorama} ratio="21/9" />

  <section id="muziki-factory" class="dr-section dr-section-line">
    <div class="dr-content-split">
      <h2>{host.title}</h2>
      <div class="dr-prose">
        <p>Il luogo che ospita il lavoro quotidiano del collettivo, a Formello. Un insieme di ambienti dedicati alla musica, alla ricerca e alla produzione.</p>
        <ul class="dr-bullets">
          <li>Sale prova</li>
          <li>Ambienti di registrazione e produzione</li>
          <li>Spazi per residenze artistiche</li>
          <li>Ambienti condivisi</li>
        </ul>
        <p><a class="dr-text-link" href={host.href}>Sito di {host.title}</a></p>
      </div>
    </div>
    <div class="dr-grid dr-grid-two dr-spaced">
      <HomeMedia image={spacesPhotos['factory-interiors']} ratio="4/3" />
      <HomeMedia image={spacesPhotos['factory-life']} ratio="4/3" />
    </div>
  </section>

  <section id="studi-di-produzione" class="dr-section dr-section-line">
    <h2>Gli studi di produzione</h2>
    <div class="dr-grid dr-grid-three dr-spaced">
      {#each productionStudios as studio (studio.id)}
        <article>
          <HomeMedia image={studioPhotos[studio.id]} ratio="4/3" />
          <div class="dr-prose media-copy">
            <h3>{studio.title}</h3>
            <ul class="dr-bullets">
              {#each studio.activities as activity (activity)}
                <li>{activity}</li>
              {/each}
            </ul>
            <ul class="people">
              {#each studio.people as person (person.slug)}
                <li><a class="dr-text-link" href={'/about#' + person.slug}>{person.slug === 'neel' ? profileTitle({ title: person.legalName ?? person.title, alias: person.alias }) : profileTitle(person)}</a></li>
              {/each}
            </ul>
          </div>
        </article>
      {/each}
    </div>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href={music.href}>{music.label}</a></div>
  </section>

  {#each productionSpaceDetails as space (space.id)}
    <section id={space.id} class="dr-section dr-section-line">
      <div class="dr-content-split">
        <h2>{space.title}</h2>
        <div class="dr-prose">
          <p>{space.description}</p>
          {#if space.uses}
            <ul class="dr-bullets">
              {#each space.uses as use (use)}<li>{use}</li>{/each}
            </ul>
          {/if}
          {#if space.id === videoDesign.id}
            <p>Jacopo Mancini e Micol Salomone collaborano nella produzione audiovisiva e nella comunicazione visiva. Per il videomaking e il suono, il collettivo può coinvolgere anche Nicholas Rutigliano.</p>
          {/if}
          {#if space.people.length}
            <ul class="people">
              {#each collectiveProfiles.filter((person) => space.people.includes(person.slug)) as person (person.slug)}
                <li><a class="dr-text-link" href={'/about#' + person.slug}>{profileTitle(person)}</a></li>
              {/each}
            </ul>
          {/if}
          <ul class="dr-link-list dr-spaced">
            {#each space.productions as id (id)}
              <li><a href={productionById[id].href}>{productionById[id].label}</a></li>
            {/each}
          </ul>
        </div>
      </div>
      {#if space.groups}
        <div class="dr-grid dr-grid-three dr-spaced">
          {#each space.groups as group (group.id)}
            <div class="dr-prose">
              <h3>{group.title}</h3>
              <ul class="dr-bullets">
                {#each group.items as item (item)}<li>{item}</li>{/each}
              </ul>
            </div>
          {/each}
        </div>
      {/if}
      <div class="dr-grid dr-spaced" class:dr-grid-two={space.photos.length === 2} class:dr-grid-three={space.photos.length === 3}>
        {#each space.photos as photo}
          <HomeMedia image={photo} ratio="4/3" />
        {/each}
      </div>
    </section>
  {/each}

  <section id="afg" class="dr-section dr-section-line">
    <div class="dr-content-split">
      <h2>AFG</h2>
      <div class="dr-prose">
        <p>Accanto a Muziki Factory, AFG rappresenta la dimensione industriale della produzione discografica, mettendo in relazione il lavoro musicale con la realizzazione del supporto fisico.</p>
        <ul class="dr-bullets">
          <li>Produzione del vinile</li>
          <li>Lavorazione del supporto fisico</li>
          <li>Relazione con la rete produttiva di Discografica Romana</li>
        </ul>
        {#each afgFounders as person (person.slug)}
          <p><a class="dr-text-link" href={'/about#' + person.slug}>{profileTitle(person)}</a> · Fondatore di AFG</p>
        {/each}
        <div class="dr-actions">
          <a class="dr-button dr-button-outline" href={vinyl.href}>{vinyl.label}</a>
          <a class="dr-text-link" href={vinylManufacturer.href}>Sito di AFG</a>
        </div>
      </div>
    </div>
    <div class="dr-spaced"><HomeMedia image={spacesPhotos.afg} ratio="16/9" /></div>
  </section>

  <section id="ambienti-di-lavoro" class="dr-section dr-section-line">
    <h2>Gli ambienti di lavoro</h2>
    <div class="dr-grid dr-grid-three dr-spaced">
      {#each residencySpaces as space (space.id)}
        <article>
          <HomeMedia image={space.photo} ratio="4/3" />
          <div class="dr-prose media-copy"><h3>{space.title}</h3><p>{space.text}</p></div>
        </article>
      {/each}
    </div>
    <div class="dr-actions"><a class="dr-button dr-button-outline" href={residencies.href}>{residencies.label}</a></div>
  </section>

  <section id="strumenti-e-tecnologie" class="dr-section dr-section-line">
    <h2>Strumenti e tecnologie</h2>
    <ul class="dr-grid dr-grid-three equipment dr-spaced">
      {#each equipment as category (category.id)}
        <li><HomeMedia image={category.photo} ratio="4/3" /><h3 class="media-copy">{category.label}</h3></li>
      {/each}
    </ul>
  </section>

  <section id="oltre-la-factory" class="dr-section dr-section-line dr-content-split">
    <h2>Oltre la Factory</h2>
    <div class="dr-prose">
      <p>Altri ambienti, studi indipendenti e luoghi culturali possono entrare a far parte dei percorsi produttivi attraverso la rete del collettivo.</p>
      <p><strong>{spaceCadets.title}</strong> · {spaceCadets.activity}. {spaceCadets.summary}</p>
      <p><a class="dr-text-link" href="/about#rete">Il luogo e la rete</a></p>
    </div>
  </section>

  <section id="lavora-con-noi" class="dr-section dr-section-line dr-content-split">
    <h2>Lavora con noi</h2>
    <ul class="dr-link-list">
      {#each [music, residencies, vinyl] as production (production.id)}
        <li><a href={production.href}>{production.label}</a></li>
      {/each}
    </ul>
  </section>

  <section id="vieni-a-conoscerci" class="dr-section dr-section-line">
    <h2>Vieni a conoscerci</h2>
    <div class="dr-actions">
      <a class="dr-button dr-button-primary" href={publicContactHref('studi', 'use')}>Richiedi uno spazio</a>
      <a class="dr-button dr-button-outline" href={publicContactHref('studi', 'visit')}>Organizza una visita</a>
    </div>
  </section>
</div>

<style>
  .media-copy { margin-top: .75rem; }
  .media-copy h3 + :is(p, ul), .dr-prose p + ul, .dr-prose ul + p { margin-top: .5rem; }
  .people, .equipment { padding: 0; list-style: none; }
  .people { display: grid; gap: .35rem; margin-top: .8rem; }
  @media (max-width: 42rem) {
    .equipment { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
