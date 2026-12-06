<script lang="ts">
  import Artwork from './Artwork.svelte';
  import type { Snippet } from 'svelte';
  import type { Artwork as ArtworkVariant } from './content';

  let { title, summary, href, meta, art, action, media, details }: {
    title: string;
    summary?: string;
    href?: string;
    meta?: string;
    art?: ArtworkVariant;
    action?: string;
    media?: Snippet;
    details?: Snippet;
  } = $props();
</script>

{#snippet content()}
  {#if media}{@render media()}{:else if art}<Artwork variant={art} />{/if}
  <div class="dr-card-copy">
    {#if meta}<p class="dr-kicker">{meta}</p>{/if}
    <h3>{title}</h3>
    {@render details?.()}
    {#if summary}<p>{summary}</p>{/if}
    {#if action && href}<p><span class="dr-text-link">{action}</span></p>{/if}
  </div>
{/snippet}

<article class="dr-card">
  {#if href}<a class="dr-card-link" {href}>{@render content()}</a>{:else}{@render content()}{/if}
</article>
