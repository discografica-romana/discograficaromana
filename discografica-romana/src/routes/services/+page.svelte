<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { publicContactHref } from '$lib/contact/public/entry';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { productionAreas, productionSpaces, productionsIntro, project, projectPreview } from '$lib/productions/catalog';
  import ProductionPortfolio from '$lib/productions/ProductionPortfolio.svelte';
</script>

{#snippet actions(href: string, contact: string)}
  <div class="dr-actions">
    <a class="dr-button dr-button-primary" {href}>Scopri di più</a>
    <a class="dr-button dr-button-outline" href={contact}>Contattaci</a>
  </div>
{/snippet}

<PageIntro title="Produzioni" intro={productionsIntro.lead} introDetails={productionsIntro.details} />

<div class="dr-wrap dr-page-body">
  <HomeMedia image={productionsIntro.photo} ratio="21/9" />

  <section class="project dr-content-split" aria-labelledby="production-project" data-production={project.id}>
    <div class="dr-prose">
      <h2 id="production-project">Sviluppa il tuo progetto musicale.</h2>
      {#each projectPreview.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
      {@render actions(project.href, publicContactHref(project.id))}
    </div>
    <HomeMedia image={projectPreview.photo} ratio="16/9" />
  </section>

  <section class="dr-section" aria-labelledby="production-areas">
    <h2 id="production-areas">Su cosa vuoi lavorare?</h2>
    <div class="areas">
      {#each productionAreas as { id, label, href, preview } (id)}
        <details data-production={id}>
          <summary>
            <span class="summary-copy">
              <span class="area-title">{label}</span>
              <span class="area-summary">{preview.summary}</span>
            </span>
            <span class="area-toggle" aria-hidden="true"></span>
          </summary>
          <div class="area-body">
            <div>
              <p>{preview.description}</p>
              <ul class="dr-bullets">
                {#each preview.topics as topic (topic)}<li>{topic}</li>{/each}
              </ul>
              <p><strong>Realtà coinvolgibili</strong><br />{preview.network}</p>
              {@render actions(href, publicContactHref(id))}
            </div>
            <HomeMedia image={preview.photo} ratio="4/3" />
          </div>
        </details>
      {/each}
    </div>
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Un progetto, molte possibilità.</h2>
    <div class="dr-prose">
      <p>Le attività possono essere richieste singolarmente oppure combinate all'interno di un percorso produttivo più ampio. Partiamo dalle esigenze del progetto, individuando insieme le competenze e le risorse necessarie.</p>
      <a class="dr-text-link" href={project.href}>Sviluppa il tuo progetto musicale</a>
    </div>
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <div class="dr-prose">
      <h2>Gli spazi e le persone</h2>
      <p>Ogni progetto può coinvolgere studi e competenze differenti. Conosci gli ambienti di Muziki Factory e le realtà con cui costruire il tuo percorso.</p>
      <div class="dr-actions">
        <a class="dr-text-link" href="/studios#studi-di-produzione">Esplora gli studi</a>
        <a class="dr-text-link" href="/about#chi-fa-parte-di-dr">Chi fa parte di DR</a>
      </div>
    </div>
    <HomeMedia image={productionSpaces.photo} ratio="4/3" />
  </section>

  <ProductionPortfolio />

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Non sai da dove iniziare?</h2>
    <div class="dr-prose">
      <p>Raccontaci la tua idea: possiamo aiutarti a individuare il percorso più adatto.</p>
      <a class="dr-text-link" href={publicContactHref('orientamento')}>Iniziamo a parlarne</a>
    </div>
  </section>
</div>

<style>
  .project {
    margin-top: 2rem;
    padding: clamp(1.25rem, 3vw, 2.5rem);
    background: var(--dr-raised);
    border-inline-start: 2px solid var(--accent);
  }
  .areas { margin-top: 1.25rem; border-top: 1px solid var(--dr-line); }
  details { border-bottom: 1px solid var(--dr-line); }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: clamp(1rem, 2.5vw, 1.65rem) .5rem;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker { display: none; }
  summary:hover .area-title, details[open] .area-title { color: var(--accent); }
  .summary-copy { display: grid; gap: .35rem; }
  .area-title { font-size: clamp(1.35rem, 3vw, 2rem); font-weight: 700; line-height: 1.15; }
  .area-summary, .area-body p { color: var(--dr-soft); }
  .area-toggle {
    position: relative;
    flex: 0 0 1.1rem;
    height: 1.1rem;
    color: var(--accent);
  }
  .area-toggle::before, .area-toggle::after {
    content: '';
    position: absolute;
    inset: calc(50% - 1px) 0 auto;
    border-top: 2px solid;
  }
  .area-toggle::after { transform: rotate(90deg); }
  details[open] .area-toggle::after { display: none; }
  .area-body {
    padding: .2rem .5rem 1.65rem;
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: 1.5rem 3rem;
  }
  .area-body p { max-width: 62ch; }
  @media (max-width: 720px) { .area-body { grid-template-columns: minmax(0, 1fr); } }
</style>
