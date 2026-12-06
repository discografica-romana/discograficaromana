<script lang="ts">
  import Artwork from './Artwork.svelte';
  import type { Artwork as ArtworkVariant } from './content';

  let { title, summary, href, meta, art }: {
    title: string;
    summary?: string;
    href: string;
    meta?: string;
    art?: ArtworkVariant;
  } = $props();
</script>

<article class="dr-card">
  <a class="dr-card-link" {href}>
    {#if art}<Artwork variant={art} />{/if}
    <div class="dr-card-copy">
      {#if meta}<p class="dr-kicker">{meta}</p>{/if}
      <h3>{title}</h3>
      {#if summary}<p>{summary}</p>{/if}
    </div>
  </a>
</article>
