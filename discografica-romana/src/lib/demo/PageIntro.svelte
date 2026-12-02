<script lang="ts">
  import type { Link } from './content';

  let { title, intro, context, back }: { title: string; intro: string; context?: string; back?: Link } = $props();
</script>

<svelte:head>
  <title>{title} · Discografica Romana</title>
  <meta name="description" content={intro} />
</svelte:head>

<header class="dr-intro dr-wrap">
  {#if back}<a class="dr-back" href={back.href}>{back.label}</a>{/if}
  {#if context}<p class="dr-kicker">{context}</p>{/if}
  <h1>{title}</h1>
  <p class="dr-intro-lead">{intro}</p>
</header>
