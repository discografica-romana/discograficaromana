<script lang="ts">
  import type { HomeImage } from './media';

  let { image, ratio, fit = 'cover' }: {
    image?: HomeImage;
    ratio?: '1/1' | '16/9' | '4/3' | '21/9' | '3/4' | '4/5';
    fit?: 'cover' | 'contain';
  } = $props();
</script>

{#if image}
  <figure>
    <img src={image.src} alt={image.alt} loading="lazy"
      style:aspect-ratio={ratio} style:object-fit={fit} style:object-position={image.position} />
    {#if image.caption || image.credit}
      <figcaption>
        {#if image.caption}<span>{image.caption}</span>{/if}
        {#if image.credit}<span>{image.credit}</span>{/if}
      </figcaption>
    {/if}
  </figure>
{:else}
  <div class="placeholder" style:aspect-ratio={ratio} aria-hidden="true"></div>
{/if}

<style>
  figure { margin: 0; min-width: 0; }
  img, .placeholder { display: block; width: 100%; }
  .placeholder { background: var(--dr-line); }
  figcaption { padding: .35rem .75rem; color: var(--dr-soft); font-size: .9rem; }
  figcaption span { display: block; }
</style>
