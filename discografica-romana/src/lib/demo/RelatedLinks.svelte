<script lang="ts">
  import type { Link } from './content';

  let { title, links, empty }: { title: string; links: Link[]; empty?: string } = $props();
</script>

<section class="dr-related">
  <h2>{title}</h2>
  {#if links.length}
    <ul class="dr-link-list">
      {#each links as link (link.href)}
        <li><a href={link.href}>{link.label}</a></li>
      {/each}
    </ul>
  {:else if empty}
    <p>{empty}</p>
  {/if}
</section>
