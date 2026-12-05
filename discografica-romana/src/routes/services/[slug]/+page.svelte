<script lang="ts">
  import ProductionDetail from '$lib/productions/ProductionDetail.svelte';

  let { data } = $props();
</script>

{#key data.production.id}
  <ProductionDetail production={data.production} />
{/key}
