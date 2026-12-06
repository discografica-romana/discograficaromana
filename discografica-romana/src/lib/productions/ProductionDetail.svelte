<script lang="ts">
  import ContactExperience from '$lib/contact/ContactExperience.svelte';
  import { focusContact } from '$lib/contact/focus';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { productionById, type Production } from './catalog';
  import ProductionNetwork from './ProductionNetwork.svelte';
  import ProductionPortfolio from './ProductionPortfolio.svelte';
  import { residencySpaces } from './studios';

  let { production }: { production: Production } = $props();
  let experience: ContactExperience;
  const related = $derived(production.related.map((id) => {
    const area = productionById[id];
    return { href: area.href, label: area.label };
  }));

  function focusRequest(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Let the browser apply the fragment navigation before focusing the heading.
    requestAnimationFrame(() => {
      const title = document.getElementById('contact-path-title') ?? document.getElementById('contact-confirm');
      void focusContact(title?.id ?? 'richiesta');
    });
  }
</script>

<PageIntro title={production.label} intro={production.intro} introDetails={production.introDetails}
  back={{ href: '/services', label: 'Produzioni' }} />

<div class="dr-wrap dr-page-body">
  <a class="dr-button dr-button-primary" href="#richiesta" onclick={focusRequest}>{production.action}</a>
  <div class="hero-photo"><HomeMedia image={production.heroPhoto} ratio="16/9" /></div>

  <section class="dr-section dr-section-line"
    class:dr-content-split={!production.sectionPhotoRatio && production.id !== 'progetto-musicale'}>
    <h2>Su cosa possiamo lavorare</h2>
    {#if production.id === 'progetto-musicale'}
      <p class="dr-prose dr-spaced">Esempi di come puoi combinare le attività in base al punto di partenza e agli obiettivi del progetto.</p>
    {/if}
    <div class="dr-grid editorial" class:dr-grid-two={Boolean(production.sectionPhotoRatio)}
      class:dr-grid-three={production.id === 'progetto-musicale'}
      class:dr-spaced={Boolean(production.sectionPhotoRatio) || production.id === 'progetto-musicale'}>
      {#if production.id === 'residenza'}<h3>Le modalità di residenza</h3>{/if}
      {#each production.sections as section (section.title)}
        <div class="dr-prose">
          {#if production.sectionPhotoRatio}<HomeMedia image={section.photo} ratio={production.sectionPhotoRatio} />{/if}
          {#if production.id === 'residenza'}
            <h4>{section.title}</h4>
          {:else}
            <h3 class:with-photo={Boolean(production.sectionPhotoRatio)}>{section.title}</h3>
          {/if}
          <p>{section.text}</p>
          {#if section.activities}
            <ul class="dr-bullets">
              {#each section.activities as activity (activity.area)}
                <li><a class="dr-text-link" href={productionById[activity.area].href}>{activity.label}</a></li>
              {/each}
            </ul>
          {/if}
        </div>
      {/each}
    </div>
  </section>

  <ProductionNetwork area={production.id} preferStudio={(id) => experience.preferStudio(id)} />

  {#if production.id === 'residenza'}
    <section class="dr-section dr-section-line">
      <h2>Gli spazi della residenza</h2>
      <div class="dr-grid dr-grid-three dr-spaced">
        {#each residencySpaces as space (space.id)}
          <div class="dr-prose">
            <HomeMedia image={space.photo} ratio="4/3" />
            <h3 class="with-photo">{space.title}</h3><p>{space.text}</p>
          </div>
        {/each}
      </div>
      <div class="dr-prose dr-spaced">
        <h3>Organizzare il periodo di lavoro</h3>
        <p>Periodo e durata dipendono dagli obiettivi del progetto. Strumentazione e supporto tecnico o artistico si valutano in base al lavoro da svolgere.</p>
        <p>Nel primo confronto puoi indicare eventuali esigenze di alloggio o chiedere di fare un sopralluogo.</p>
        <a class="dr-text-link" href="/studios">Scopri gli studi</a>
      </div>
    </section>
  {/if}

  <ProductionPortfolio area={production.id} />

  <div class="dr-section dr-section-line">
    <ContactExperience bind:this={experience} initial={production.id} embedded />
  </div>

  <div class="dr-detail-links dr-section-line">
    <RelatedLinks title="Altri ambiti da esplorare" links={related} />
  </div>
</div>

<style>
  .hero-photo { margin-top: 1.5rem; }
  .editorial { gap: 1.4rem; }
  .editorial h3 + p { margin-top: .25rem; }
  .with-photo { margin-top: .75rem; }
</style>
