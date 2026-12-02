<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { contactHref } from '$lib/contact/choices';
  import { residencyPath } from '$lib/contact/residency';
</script>

<PageIntro title="Residenze" intro="Un periodo di lavoro a Formello per sviluppare musica, provare idee in studio e confrontarsi con il collettivo." />

<div class="dr-wrap dr-page-body">
  <section>
    <SectionHeading title="Cosa puoi sviluppare" />
    <div class="dr-grid dr-grid-three">
      <article class="dr-panel"><h3>Scrivere</h3><p>Far crescere bozze, arrangiamenti o un’idea ancora aperta.</p></article>
      <article class="dr-panel"><h3>Registrare</h3><p>Preparare demo, lavorare alla presa diretta o documentare una ricerca.</p></article>
      <article class="dr-panel"><h3>Preparare un live</h3><p>Costruire una scaletta, provare un set e riascoltarlo insieme.</p></article>
    </div>
  </section>

  <section class="dr-section dr-section-line dr-content-split">
    <h2>Gli spazi</h2>
    <div class="dr-prose">
      <p>Il lavoro si svolge a Muziki Factory. Studio di registrazione, sale di preproduzione e spazi per riprese e live offrono contesti diversi a seconda dell’obiettivo.</p>
      <a class="dr-text-link" href="/studios">Esplora gli studi</a>
    </div>
  </section>

  <section class="dr-section dr-section-line">
    <SectionHeading title="Il percorso" />
    <ol class="dr-steps">
      <li><h3>Racconta il progetto</h3><p>Condividi il punto di partenza e il risultato che vorresti raggiungere.</p></li>
      <li><h3>Definisci il lavoro</h3><p>Con il collettivo si mettono a fuoco spazi, persone e tempi.</p></li>
      <li><h3>Lavora in studio</h3><p>Alterna sessioni e ascolti condivisi, raccogliendo i materiali per proseguire.</p></li>
    </ol>
  </section>

  <div class="dr-section dr-section-line">
    <a class="dr-button dr-button-primary" href={contactHref(residencyPath.id)}>{residencyPath.access}</a>
  </div>
</div>
