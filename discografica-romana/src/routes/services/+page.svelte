<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { contactHref } from '$lib/contact/choices';
  import { productionAreas, productionsIntro, project } from '$lib/productions/catalog';
  import ProductionPhoto from '$lib/productions/ProductionPhoto.svelte';
</script>

{#snippet actions(href: string, contact: string)}
  <div class="dr-actions">
    <a class="dr-button dr-button-primary" {href}>Scopri di più</a>
    <a class="dr-button dr-button-outline" href={contact}>Contattaci</a>
  </div>
{/snippet}

<PageIntro title="Produzioni" intro={productionsIntro.text} />

<div class="dr-wrap dr-page-body">
  <ProductionPhoto photo={productionsIntro.photo} hero />

  <section class="project dr-content-split" aria-labelledby="production-project" data-production={project.id}>
    <h2 id="production-project">Sviluppa il tuo progetto musicale.</h2>
    <div>
      <p class="dr-prose">{project.intro}</p>
      {@render actions(project.href, contactHref(project.id))}
    </div>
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
          <div class="area-body" class:with-photo={Boolean(preview.photo)}>
            <div>
              <p>{preview.description}</p>
              <ul class="dr-bullets">
                {#each preview.topics as topic (topic)}<li>{topic}</li>{/each}
              </ul>
              {@render actions(href, contactHref(id))}
            </div>
            <ProductionPhoto photo={preview.photo} />
          </div>
        </details>
      {/each}
    </div>
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Gli spazi e le persone</h2>
    <div class="dr-prose">
      <p>Ogni progetto può coinvolgere studi e competenze differenti. Conosci gli ambienti di Muziki Factory e le realtà con cui costruire il tuo percorso.</p>
      <a class="dr-text-link" href="/studios">Scopri gli studi</a>
    </div>
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Non sai da dove iniziare?</h2>
    <div class="dr-prose">
      <p>Raccontaci la tua idea: possiamo aiutarti a individuare il percorso più adatto.</p>
      <a class="dr-text-link" href={contactHref('orientamento')}>Iniziamo a parlarne</a>
    </div>
  </section>
</div>

<style>
  .project {
    padding: clamp(1.25rem, 3vw, 2.5rem);
    background: var(--dr-raised);
    border-inline-start: 2px solid var(--accent);
  }
  :global(figure) + .project { margin-top: 2rem; }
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
  .area-body { padding: .2rem .5rem 1.65rem; }
  .area-body p { max-width: 62ch; }
  .with-photo {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: 1.5rem 3rem;
  }
  @media (max-width: 720px) { .with-photo { grid-template-columns: minmax(0, 1fr); } }
</style>
