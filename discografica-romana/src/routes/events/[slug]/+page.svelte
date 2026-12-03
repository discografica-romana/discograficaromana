<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { contactHref } from '$lib/contact/choices';
  import { eventsPath } from '$lib/contact/events';

  let { data } = $props();
  let event = $derived(data.event);
</script>

<PageIntro title={event.title} intro={event.summary} context={event.status} back={{ href: '/events', label: 'Tutti gli eventi' }} />

<div class="dr-wrap dr-page-body">
  <div class="dr-content-split">
    <section class="dr-panel">
      <h2>Informazioni</h2>
      <dl class="dr-event-facts">
        <div><dt>Quando</dt><dd>{event.timing}</dd></div>
        <div><dt>Dove</dt><dd>{event.space}</dd></div>
      </dl>
    </section>
    <section class="dr-prose">
      <h2>Programma di esempio</h2>
      <ul class="dr-bullets">
        {#each event.programme as item (item)}<li>{item}</li>{/each}
      </ul>
    </section>
  </div>
  <div class="dr-grid dr-grid-two dr-section-line dr-detail-links">
    <RelatedLinks title="Nel sito" links={event.related} />
    <RelatedLinks title="Proponi un progetto" links={[{ href: contactHref(eventsPath.id), label: eventsPath.access }]} />
  </div>
</div>
