<script lang="ts">
  import { profileTitle } from '$lib/demo/profiles';
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import type { ProductionId } from './catalog';
  import { portfolio, showPortfolioPlaceholders } from './portfolio';

  let { area }: { area?: ProductionId } = $props();
  const projects = $derived(portfolio.filter((project) => area === undefined || project.areas.includes(area)));
  const placeholders = $derived(showPortfolioPlaceholders ? Math.max(0, 2 - projects.length) : 0);
</script>

{#if projects.length || placeholders}
  <section class="dr-section dr-section-line" aria-labelledby="production-portfolio">
    <h2 id="production-portfolio">{area === 'vinile' ? 'Edizioni realizzate' : 'Progetti realizzati'}</h2>
    <div class="dr-grid dr-grid-two dr-spaced">
      {#each projects as project (project.id)}
        <article class="dr-prose">
          <HomeMedia image={project.image} ratio="16/9" />
          <h3>{project.title}</h3>
          <p>{project.artistOrClient}</p>
          <p>{project.activities.join(', ')}</p>
          {#each project.people as person (person.slug)}
            <a class="dr-text-link" href={'/about#' + person.slug}>{profileTitle(person)}</a>
          {/each}
          {#if project.organizations.length}<p>{project.organizations.map((entry) => entry.title).join(', ')}</p>{/if}
          {#if project.editionDetails?.length}<p>{project.editionDetails.join(' · ')}</p>{/if}
          {#if project.credits.length}<p>{project.credits.join(' · ')}</p>{/if}
          {#each [project.detail, project.video] as link}
            {#if link}<a class="dr-text-link" href={link.href}>{link.label}</a>{/if}
          {/each}
        </article>
      {/each}
      {#each { length: placeholders }}
        <HomeMedia ratio="16/9" />
      {/each}
    </div>
  </section>
{/if}
