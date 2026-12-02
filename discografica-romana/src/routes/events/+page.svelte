<script lang="ts">
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { events } from '$lib/demo/content';

  const proposals = events.filter((event) => event.status === 'Proposta dimostrativa');
  const archive = events.filter((event) => event.status === 'Archivio dimostrativo');
</script>

<PageIntro title="Eventi" intro="Ascolti, sessioni aperte e incontri. Le schede mostrano formati di esempio e non indicano appuntamenti confermati." />

<div class="dr-wrap dr-page-body">
  <section>
    <SectionHeading title="Proposte" />
    <div class="dr-grid dr-grid-two">
      {#each proposals as event (event.slug)}
        <ContentCard title={event.title} summary={event.summary} href={'/events/' + event.slug} meta={event.timing} art="rings" />
      {/each}
    </div>
  </section>
  <section class="dr-section dr-section-line">
    <SectionHeading title="Archivio dimostrativo" />
    <div class="dr-grid dr-grid-two">
      {#each archive as event (event.slug)}
        <ContentCard title={event.title} summary={event.summary} href={'/events/' + event.slug} meta={event.timing} art="signal" />
      {/each}
    </div>
  </section>
</div>
