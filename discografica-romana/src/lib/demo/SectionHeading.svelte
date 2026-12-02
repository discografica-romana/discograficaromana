<script lang="ts">
  import type { Link } from './content';

  let { title, intro, link }: { title: string; intro?: string; link?: Link } = $props();
</script>

<div class="dr-section-heading">
  <div>
    <h2>{title}</h2>
    {#if intro}<p>{intro}</p>{/if}
  </div>
  {#if link}<a class="dr-text-link" href={link.href}>{link.label}</a>{/if}
</div>
