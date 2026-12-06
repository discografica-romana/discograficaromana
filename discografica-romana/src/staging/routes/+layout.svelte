<script lang="ts">
	import '../../App.css';
	import '../../routes/layout.css';
	import '../fonts/barlow-condensed.css';
	import favicon from '$lib/assets/favicon.png';
	import logo from '../../../static/images/logo.png?url';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" href={favicon} />
</svelte:head>

<header class="dr-header">
	<a class="dr-skip" href="#main-content">Vai al contenuto</a>
	<div class="dr-wrap dr-topbar">
		<a class="dr-logo" href="/contact">
			<img src={logo} width="136" height="34" alt="Discografica Romana · Contatti" />
		</a>
	</div>
</header>

<main id="main-content" class="dr-main" tabindex="-1">{@render children()}</main>
