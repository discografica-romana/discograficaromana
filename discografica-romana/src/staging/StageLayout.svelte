<script lang="ts">
	import '../App.css';
	import '../routes/layout.css';
	import './fonts/barlow-condensed.css';
	import favicon from '$lib/assets/favicon.png';
	import Navbar from '$lib/Navbar.svelte';
	import Footer from '$lib/Footer.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" href={favicon} />
</svelte:head>

<Navbar />
<main id="main-content" class="dr-main" tabindex="-1">{@render children()}</main>
<Footer />
