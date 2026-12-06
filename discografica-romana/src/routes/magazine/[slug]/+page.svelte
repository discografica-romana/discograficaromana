<script lang="ts">
  import Artwork from '$lib/demo/Artwork.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { formatDate } from '$lib/demo/content';

  let { data } = $props();
  let article = $derived(data.article);
</script>

<PageIntro title={article.title} intro={article.summary} context={article.category + ' · Articolo dimostrativo'} back={{ href: '/magazine', label: 'Tutto il Magazine' }} />

<div class="dr-wrap dr-page-body">
  <div class="dr-article">
    <p class="dr-byline">{article.author} <span aria-hidden="true">·</span> <time datetime={article.date}>{formatDate(article.date)}</time></p>
    {#if article.layout === 'notes'}
      <div class="dr-detail-grid dr-article-notes">
        <div class="dr-detail-art"><Artwork variant={article.art} /></div>
        <div class="dr-prose dr-detail-copy">
          {#each article.sections as section (section.title)}
            <section><h2>{section.title}</h2><p>{section.text}</p></section>
          {/each}
        </div>
      </div>
    {:else}
      <div class="dr-article-cover"><Artwork variant={article.art} /></div>
      <div class="dr-prose dr-detail-copy dr-article-text">
        {#each article.sections as section (section.title)}
          <section><h2>{section.title}</h2><p>{section.text}</p></section>
        {/each}
      </div>
    {/if}
    {#if article.related.length}
      <div class="dr-section-line dr-detail-links">
        <RelatedLinks title="Nel sito" links={article.related} />
      </div>
    {/if}
  </div>
</div>
