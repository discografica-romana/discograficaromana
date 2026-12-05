<script lang="ts">
  import type { Photo } from './catalog';

  let { photo, hero = false }: { photo?: Photo; hero?: boolean } = $props();
</script>

{#if photo}
  <figure>
    <img class:hero src={photo.src} alt={photo.alt} loading={hero ? 'eager' : 'lazy'} />
    {#if photo.credit}<figcaption>{photo.credit}</figcaption>{/if}
  </figure>
{/if}

<style>
  figure { margin: 0; min-width: 0; }
  img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
  img.hero { aspect-ratio: 16 / 9; }
  figcaption { margin-top: .35rem; color: var(--dr-soft); }
</style>
