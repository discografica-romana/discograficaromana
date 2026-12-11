<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RelatedLinks from '$lib/demo/RelatedLinks.svelte';
  import { formatDate } from '$lib/demo/content';
  import { eventHref, publishedEvents } from '$lib/events/catalog';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import { categories, formats } from '$lib/magazine/content';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let article = $derived(data.article);
  const related = $derived([
    ...article.related,
    ...publishedEvents
      .filter((event) => event.documentation?.articleSlug === article.slug)
      .map(({ slug, title }) => ({ href: eventHref(slug), label: title }))
  ]);
</script>

<article>
  <PageIntro title={article.title} intro={article.summary}
    context={categories[article.category] + ' · ' + formats[article.format]}
    back={{ href: '/magazine', label: 'Torna al Magazine' }} />

  <div class="dr-wrap dr-page-body">
    <div class="article-body">
      {#if article.author || article.date}
        <p class="dr-byline">
          {article.author}
          {#if article.author && article.date}<span aria-hidden="true">·</span>{/if}
          {#if article.date}<time datetime={article.date}>{formatDate(article.date)}</time>{/if}
        </p>
      {/if}

      <div class="cover" class:portrait={article.cover.ratio === '3/4'} class:square={article.cover.ratio === '1/1'}>
        <HomeMedia image={article.cover.image} ratio={article.cover.ratio} fit="contain" />
      </div>

      {#each article.body as block}
        {#if block.kind === 'text'}
          <section class="dr-prose reading-width">
            <h2>{block.title}</h2>
            {#each block.paragraphs as paragraph}<p>{paragraph}</p>{/each}
          </section>
        {:else if block.kind === 'image'}
          <div class="body-image" class:portrait={block.media.ratio === '3/4'}>
            <HomeMedia image={block.media.image} ratio={block.media.ratio} />
          </div>
        {:else if block.kind === 'pair'}
          <div class="image-pair">
            {#each block.media as media}
              <HomeMedia image={media.image} ratio={media.ratio} />
            {/each}
          </div>
        {:else if block.kind === 'credits'}
          <section class="dr-prose reading-width">
            <h2>Crediti</h2>
            <dl>
              {#each block.entries as { label, value } (label)}
                <div><dt>{label}</dt><dd>{value}</dd></div>
              {/each}
            </dl>
          </section>
        {:else}
          <ul class="dr-link-list reading-width body-links">
            {#each block.links as link (link.href)}
              <li><a href={link.href}>{link.label}</a></li>
            {/each}
          </ul>
        {/if}
      {/each}

      {#if related.length}
        <div class="dr-section-line dr-detail-links reading-width">
          <RelatedLinks title="Nel sito" links={related} />
        </div>
      {/if}
    </div>
  </div>
</article>

<style>
  .article-body {
    max-width: 58rem;
    margin-inline: auto;
    display: grid;
    gap: clamp(1.6rem, 4vw, 3rem);
  }
  .article-body .dr-byline { margin: 0; }
  .reading-width { width: 100%; max-width: 42rem; margin-inline: auto; }
  .portrait { width: min(100%, 23rem); margin-inline: auto; }
  .square { width: min(100%, 33rem); margin-inline: auto; }
  .body-links { margin: -1rem auto 0; }
  dl > div + div { margin-top: .5rem; }
  dt { font-weight: 700; }
  .image-pair { display: grid; gap: 1rem; }
  .dr-detail-links { margin-top: 0; }

  @media (min-width: 48rem) {
    .image-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
