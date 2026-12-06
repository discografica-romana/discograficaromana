<script lang="ts">
  import type { HomeImage } from './media';

  let { image, ratio }: { image?: HomeImage; ratio: '16/9' | '4/3' | '21/9' | '3/4' } = $props();
</script>

{#if image}
  <figure>
    <img src={image.src} alt={image.alt} loading="lazy"
      style:aspect-ratio={ratio} style:object-position={image.position} />
    {#if image.credit}<figcaption>{image.credit}</figcaption>{/if}
  </figure>
{:else}
  <div class="placeholder" style:aspect-ratio={ratio} aria-hidden="true"></div>
{/if}

<style>
  figure { margin: 0; min-width: 0; }
  img, .placeholder { display: block; width: 100%; }
  img { object-fit: cover; }
  .placeholder { background: var(--dr-line); }
  figcaption { padding: .35rem .75rem; color: var(--dr-soft); font-size: .9rem; }
</style>
