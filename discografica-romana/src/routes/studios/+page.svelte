<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { host, studios } from '$lib/demo/places';
</script>

<PageIntro title="Studi" intro="Gli spazi di Muziki Factory, a Formello, ospitano il lavoro del collettivo." back={{ href: '/residencies', label: 'Residenze' }} />

<div class="dr-wrap dr-page-body">
  <section>
    <SectionHeading title="Spazi di lavoro" intro="Una panoramica degli ambienti che possono entrare in un percorso di residenza." />
    <div class="dr-grid dr-grid-three">
      {#each studios as studio (studio.title)}
        <article class="dr-panel"><h3>{studio.title}</h3><p>{studio.summary}</p></article>
      {/each}
    </div>
    <p class="dr-spaced"><a class="dr-text-link" href={host.href}>Scopri gli spazi sul sito di Muziki Factory</a></p>
  </section>
</div>
