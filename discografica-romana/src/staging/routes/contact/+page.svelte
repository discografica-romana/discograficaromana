<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import ContactPage from '../../../routes/contact/+page.svelte';

	let { data }: ComponentProps<typeof ContactPage> = $props();
</script>

<ContactPage {data} />
