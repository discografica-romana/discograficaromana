<script lang="ts">
  import type { Link } from './content';

  let { title, intro, introDetails = [], context, back }: {
    title: string; intro?: string; introDetails?: readonly string[]; context?: string; back?: Link;
  } = $props();
</script>

<svelte:head>
  <title>{title} · Discografica Romana</title>
  {#if intro}<meta name="description" content={intro} />{/if}
</svelte:head>

<header class="dr-intro dr-wrap">
  {#if back}<a class="dr-back" href={back.href}>{back.label}</a>{/if}
  {#if context}<p class="dr-kicker">{context}</p>{/if}
  <h1>{title}</h1>
  {#if intro}<p class="dr-intro-lead">{intro}</p>{/if}
  {#if introDetails.length}
    <div class="dr-prose">
      {#each introDetails as paragraph (paragraph)}<p>{paragraph}</p>{/each}
    </div>
  {/if}
</header>
