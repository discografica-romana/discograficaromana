<script lang="ts">
  import ProductionDetail from '$lib/productions/ProductionDetail.svelte';
  import { residencies } from '$lib/productions/catalog';
</script>

<ProductionDetail production={residencies} />
