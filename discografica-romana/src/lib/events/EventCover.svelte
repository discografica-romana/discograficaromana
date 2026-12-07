<script lang="ts">
  import HomeMedia from '$lib/home/HomeMedia.svelte';
  import type { EventMedia } from './catalog';

  let { media }: { media?: EventMedia } = $props();
</script>

{#if media?.kind === 'photo'}
  <HomeMedia image={media.image} ratio={media.ratio} />
{:else}
  <HomeMedia image={media?.image} ratio={media?.image ? undefined : '4/5'} fit="contain" />
{/if}
