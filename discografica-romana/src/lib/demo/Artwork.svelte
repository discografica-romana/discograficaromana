<script lang="ts">
  import type { Artwork } from './content';
  let { variant }: { variant: Artwork } = $props();
</script>

<div class="dr-art dr-art-{variant}" aria-hidden="true"></div>
