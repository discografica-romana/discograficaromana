<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RequestPreview from '$lib/demo/RequestPreview.svelte';
  import { contactHref } from '$lib/contact/choices';
  import { getPath } from '$lib/contact/paths';

  let { data } = $props();
  let service = $derived(data.service);
  let path = $derived(getPath(service.request));
</script>

<PageIntro title={service.title} intro={service.summary} back={{ href: '/services', label: 'Tutte le produzioni' }} />

<div class="dr-wrap dr-page-body">
  <div class="dr-content-split">
    <section class="dr-prose">
      <h2>A chi si rivolge</h2>
      <p>{service.audience}</p>
    </section>
    <section class="dr-panel">
      <h2>Attività possibili</h2>
      <ul class="dr-bullets">{#each service.activities as activity (activity)}<li>{activity}</li>{/each}</ul>
    </section>
  </div>
  <section class="dr-section dr-section-line dr-content-split">
    <h2>Esempio di progetto</h2>
    <div class="dr-prose"><p>{service.example}</p></div>
  </section>
  {#if path}
    <div class="dr-section dr-section-line">
      <a class="dr-button dr-button-primary" href={contactHref(path.id)}>{path.access}</a>
    </div>
  {:else if service.request === 'uscita' || service.request === 'evento'}
    {#key service.request}<RequestPreview kind={service.request} contactLink />{/key}
  {/if}
</div>
