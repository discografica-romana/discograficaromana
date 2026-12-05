<script lang="ts">
  import ContactExperience from '$lib/contact/ContactExperience.svelte';
  import { focusContact } from '$lib/contact/focus';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { host, vinylManufacturer } from '$lib/demo/places';
  import { productions, requestIntro, type Production } from './catalog';
  import ProductionPhoto from './ProductionPhoto.svelte';
  import { musicStudios, residencySpaces } from './studios';

  let { production }: { production: Production } = $props();
  let experience: ContactExperience;
  const related = $derived(production.related.flatMap((id) => {
    const area = productions.find((entry) => entry.id === id);
    return area ? [{ href: area.href, label: area.label }] : [];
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

<PageIntro title={production.title} intro={production.intro} context={production.label}
  back={{ href: '/services', label: 'Produzioni' }} />

<div class="dr-wrap dr-page-body">
  <a class="dr-button dr-button-primary" href="#richiesta" onclick={focusRequest}>{production.action}</a>
  {#if production.heroPhoto}
    <div class="hero-photo"><ProductionPhoto photo={production.heroPhoto} hero /></div>
  {/if}

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Su cosa possiamo lavorare</h2>
    <div class="editorial dr-prose">
      {#each production.sections as section (section.title)}
        <div><h3>{section.title}</h3><p>{section.text}</p></div>
      {/each}
    </div>
  </section>

  <section class="dr-section dr-section-line">
    <h2>Chi può seguire il progetto</h2>
    {#if production.id === 'produzione'}
      <p class="dr-prose section-intro">Più studi possono intervenire sullo stesso progetto con competenze, strumenti e modalità di lavoro differenti. Puoi indicare una preferenza oppure valutare insieme a noi le alternative.</p>
      <ul class="studio-list dr-grid dr-grid-three">
        {#each musicStudios as studio (studio.id)}
          <li class="dr-panel">
            <ProductionPhoto photo={studio.photo} />
            <h3>{studio.title}</h3>
            <p>{studio.text}</p>
            {#if studio.href}<a class="dr-text-link" href={studio.href}>{studio.title}</a>{/if}
            <button type="button" class="dr-button dr-button-outline" onclick={() => experience.preferStudio(studio.id)}
              aria-label={'Preferisco questo studio: ' + studio.title}>Preferisco questo studio</button>
          </li>
        {/each}
      </ul>
    {:else if production.id === 'vinile' || production.id === 'residenza'}
      {@const partner = production.id === 'vinile' ? vinylManufacturer : host}
      <div class="dr-prose section-intro">
        <h3><a class="dr-text-link" href={partner.href}>{partner.title}</a></h3>
        <p>{partner.summary}</p>
      </div>
    {:else}
      <p class="dr-prose section-intro">Il team di Discografica Romana individua con te le competenze da coinvolgere in base al progetto.</p>
    {/if}
  </section>

  {#if production.id === 'residenza'}
    <section class="dr-section dr-section-line dr-content-split">
      <h2>Gli spazi della residenza</h2>
      <div class="editorial dr-prose">
        {#each residencySpaces as space (space.id)}
          <div>
            <ProductionPhoto photo={space.photo} />
            <h3>{space.title}</h3><p>{space.text}</p>
          </div>
        {/each}
        <a class="dr-text-link" href="/studios">Scopri gli studi</a>
      </div>
    </section>
  {/if}

  <section class="request-section dr-section dr-section-line">
    <h2>Come iniziare</h2>
    <ContactExperience bind:this={experience} initial={production.id} embeddedIntro={requestIntro} />
  </section>

  <RelatedLinks title="Altri ambiti da esplorare" links={related} />
</div>

<style>
  .hero-photo { margin-top: 1.5rem; }
  .editorial { display: grid; gap: 1.4rem; }
  .editorial h3 + p { margin-top: .25rem; }
  .section-intro { margin-top: .75rem; }
  .studio-list { list-style: none; padding: 0; margin-top: 1.25rem; }
  .studio-list li { display: flex; flex-direction: column; align-items: flex-start; }
  .studio-list button { margin-top: auto; }
  .studio-list p { margin-bottom: 1rem; }
  .request-section > h2 { margin-bottom: 1.25rem; }
</style>
