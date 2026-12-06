<script lang="ts">
  import type { ArtistLinks } from './artist-links';

  let { links, artistName, heading = 'h3' }: { links: ArtistLinks; artistName: string; heading?: 'h2' | 'h3' } = $props();

  const groups = $derived([
    { title: 'Ascolta', links: links.listen },
    { title: 'Video', links: links.video },
    { title: 'Segui', links: [{ label: 'Instagram', href: links.instagram }, ...(links.social ?? [])] },
    { title: 'Altri riferimenti', links: links.references }
  ]);
</script>

{#if links.website}
  <a class="dr-text-link" href={links.website} aria-label={'Sito ufficiale — ' + artistName}>Sito ufficiale</a>
{/if}

<div class="link-groups">
  {#each groups as group (group.title)}
    {#if group.links?.length}
      <section>
        <svelte:element this={heading}>{group.title}</svelte:element>
        <ul class="dr-link-list">
          {#each group.links as link (link.href)}
            <li><a href={link.href} aria-label={link.label + ' — ' + artistName}>{link.label}</a></li>
          {/each}
        </ul>
      </section>
    {/if}
  {/each}
</div>

<style>
  .link-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 1.15rem 2rem;
    margin-top: 1rem;
  }
  .dr-link-list { margin-top: .5rem; }
</style>
