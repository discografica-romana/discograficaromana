<script lang="ts">
  import { onMount } from 'svelte';
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { articles, categories, featuredSlug, formats, type Category } from '$lib/magazine/content';

  const filterIds = Object.keys(categories) as Category[];
  let active = $state<Category | 'all'>('all');
  let ready = $state(false);
  let allButton: HTMLButtonElement;
  let shown = $derived(active === 'all' ? articles : articles.filter((article) => article.category === active));

  onMount(() => { ready = true; });

  function showAll() {
    active = 'all';
    allButton.focus();
  }
</script>

<PageIntro title="Magazine" intro="Storie, suoni e idee che attraversano Discografica Romana: persone, processi di lavoro, strumenti e cultura musicale." />

<div class="dr-wrap dr-page-body">
  <div class="dr-filters" role="group" aria-label="Categorie del Magazine">
    <button type="button" bind:this={allButton} disabled={!ready} aria-pressed={active === 'all'} onclick={showAll}>Tutti</button>
    {#each filterIds as category (category)}
      <button type="button" disabled={!ready} aria-pressed={active === category} onclick={() => { active = category; }}>{categories[category]}</button>
    {/each}
  </div>
  <div role="status">
    {#if shown.length}
      <p class="sr-only">{shown.length} {shown.length === 1 ? 'contenuto' : 'contenuti'}</p>
    {:else}
      <p>Non ci sono ancora contenuti in questa categoria.</p>
    {/if}
  </div>
  {#if shown.length}
    <div class="editorial-grid">
      {#each shown as article (article.slug)}
        <article class:featured={article.slug === featuredSlug}>
          <div class="cover" class:portrait={article.cover.ratio === '3/4'}>
            <HomeMedia image={article.cover.image} ratio={article.cover.ratio} fit="contain" />
          </div>
          <div class="entry-copy">
            <p class="dr-kicker">{categories[article.category]} · {formats[article.format]}</p>
            <h2><a href={'/magazine/' + article.slug}>{article.title}</a></h2>
            <p>{article.summary}</p>
          </div>
        </article>
      {/each}
    </div>
  {:else}
    <button class="dr-button dr-button-outline reset" type="button" onclick={showAll}>Mostra tutti</button>
  {/if}
  {#if active === 'scene'}
    <div class="dr-actions"><a class="dr-text-link" href="/events">Tutti gli eventi</a></div>
  {/if}
</div>

<style>
  .editorial-grid { display: grid; gap: clamp(2rem, 5vw, 4rem); }
  .editorial-grid article { min-width: 0; align-self: start; }
  .entry-copy { display: grid; gap: .55rem; margin-top: 1rem; }
  .entry-copy p:last-child { color: var(--dr-soft); max-width: 55ch; }
  h2 a { color: inherit; text-decoration: none; }
  h2 a:hover, h2 a:focus-visible { color: var(--accent); text-decoration: underline; }
  .reset { margin-top: 1rem; }

  @media (min-width: 48rem) {
    .editorial-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .featured {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-items: center;
      gap: clamp(2rem, 5vw, 4rem);
      padding-bottom: clamp(2rem, 5vw, 4rem);
      border-bottom: 1px solid var(--dr-line);
    }
    .featured .entry-copy { margin-top: 0; }
    .featured h2 { font-size: clamp(2rem, 4vw, 3.7rem); }
    .portrait { max-width: 24rem; }
  }
</style>
