<script lang="ts">
  const media: { poster: string; video?: string } = { poster: '/images/hero-poster.jpg' };
</script>

<section class="dr-hero">
  {#if media.video}
    <video class="dr-hero-image" src={media.video} poster={media.poster} muted playsinline aria-hidden="true"></video>
  {:else}
    <img class="dr-hero-image" src={media.poster} alt="" width="1280" height="570" fetchpriority="high" />
  {/if}
  <div class="dr-wrap dr-hero-content">
    <p class="dr-kicker">Collettivo musicale indipendente</p>
    <h1>Lo spazio delle <br />possibilità.</h1>
    <p class="dr-hero-lead">Mettiamo in relazione artisti, studi e professionisti per sviluppare, produrre e pubblicare musica indipendente.</p>
    <p class="hero-complement">Dalla prima idea alla sua realizzazione, costruiamo percorsi produttivi intorno alle esigenze di ogni progetto.</p>
    <div class="dr-actions">
      <a class="dr-button dr-button-primary" href="/services">Esplora le produzioni</a>
      <a class="dr-button dr-button-outline" href="/about">Conosci il collettivo</a>
    </div>
  </div>
</section>

<style>
  .hero-complement { max-width: 32rem; margin-top: .75rem; }
</style>
