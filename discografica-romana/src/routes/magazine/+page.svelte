<script lang="ts">
  import ContentCard from '$lib/demo/ContentCard.svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { articles, categories, formatDate, type Category } from '$lib/demo/content';

  let active = $state<Category | 'Tutti'>('Tutti');
  let shown = $derived(active === 'Tutti' ? articles : articles.filter((article) => article.category === active));
</script>

<PageIntro title="Magazine" intro="Storie dal collettivo, diari di studio, strumenti e uscite. Gli articoli in archivio sono dimostrativi." />

<div class="dr-wrap dr-page-body">
  <div class="dr-filters" role="group" aria-label="Categorie del Magazine">
    {#each ['Tutti' as const, ...categories] as category (category)}
      <button type="button" aria-pressed={active === category} onclick={() => { active = category; }}>{category}</button>
    {/each}
  </div>
  <p class="sr-only" role="status">{shown.length} {shown.length === 1 ? 'articolo' : 'articoli'}</p>
  <div class="dr-grid dr-grid-three">
    {#each shown as article (article.slug)}
      <ContentCard title={article.title} summary={article.summary} href={'/magazine/' + article.slug} meta={article.category + ' · ' + formatDate(article.date)} art={article.art} />
    {/each}
  </div>
</div>
