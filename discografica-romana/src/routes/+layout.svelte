<script lang="ts">
  import '../App.css';
  import './layout.css';
  import { page } from '$app/state';
  import favicon from '$lib/assets/favicon.png';
  import Navbar from '$lib/Navbar.svelte';
  import Footer from '$lib/Footer.svelte';

  let { children } = $props();
  const privateScreen = $derived(page.route.id === '/login' || page.route.id?.startsWith('/admin'));
</script>

<svelte:head>
  <link rel="icon" type="image/png" href={favicon} />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;700&display=swap" />
</svelte:head>

<Navbar />
{#if privateScreen}
  <div id="main-content" tabindex="-1">{@render children()}</div>
{:else}
  <main id="main-content" class="dr-main" tabindex="-1">{@render children()}</main>
{/if}
<Footer />
