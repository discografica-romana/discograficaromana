<script lang="ts">
  import NetworkCards from '$lib/demo/NetworkCards.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import SectionHeading from '$lib/demo/SectionHeading.svelte';
  import { contactHref } from '$lib/contact/choices';
  import { collaborationPath } from '$lib/contact/collaboration';
</script>

<PageIntro title="La discografica" intro="Discografica Romana è un collettivo musicale. Mettiamo in relazione artisti, spazi, strumenti e competenze per sperimentare, produrre e pubblicare." />

<div class="dr-wrap dr-page-body">
  <section class="dr-content-split">
    <h2>Come lavoriamo</h2>
    <div class="dr-prose">
      <p>Ascoltiamo il progetto prima di decidere quali risorse servono. Il percorso può partire da un’idea da mettere a fuoco, da una sessione di registrazione o da musica già pronta per uscire.</p>
      <p>Obiettivi, responsabilità e passaggi vengono condivisi con chi partecipa, così ogni scelta resta comprensibile lungo il lavoro.</p>
    </div>
  </section>

  <section class="dr-section dr-section-line">
    <SectionHeading title="Persone e competenze" intro="Ambiti di lavoro esemplificativi. I profili delle persone saranno inseriti quando confermati." />
    <div class="dr-grid dr-grid-three">
      <article class="dr-panel"><h3>Direzione artistica</h3><p>Ascolto dei progetti, confronto sulla scrittura e accompagnamento nelle scelte.</p></article>
      <article class="dr-panel"><h3>Suono e produzione</h3><p>Preproduzione, ripresa, mix e dialogo tra studio e artisti.</p></article>
      <article class="dr-panel"><h3>Documentazione e rete</h3><p>Racconto dei processi, cura editoriale e raccordo con le realtà coinvolte.</p></article>
    </div>
  </section>

  <section id="rete" class="dr-section dr-section-line">
    <SectionHeading title="Il luogo e la rete" intro="DR lavora negli spazi di Muziki Factory e si mette in relazione con realtà indipendenti." />
    <NetworkCards />
    <div class="dr-actions">
      <a class="dr-button dr-button-primary" href={contactHref(collaborationPath.id)}>{collaborationPath.access}</a>
    </div>
  </section>
</div>
