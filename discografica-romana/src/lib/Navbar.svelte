<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { contactLink, navigation } from '$lib/demo/navigation';

  let open = $state(false);
  let toggle: HTMLButtonElement;

  afterNavigate(() => { open = false; });

  function current(href: string) {
    if (page.url.pathname === href) return 'page';
    if (page.url.pathname.startsWith(href + '/')) return 'location';
    return undefined;
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      open = false;
      toggle.focus();
    }
  }
</script>

<svelte:window onkeydown={handleKey} />

<header class="dr-header">
  <a class="dr-skip" href="#main-content">Vai al contenuto</a>
  <div class="dr-wrap dr-topbar">
    <a class="dr-logo" href="/" aria-current={current('/')} onclick={() => { open = false; }}>
      <img src="/images/logo.png" width="136" height="34" alt="Discografica Romana · Home" />
    </a>
    <button class="dr-menu-toggle" type="button" bind:this={toggle} aria-expanded={open} aria-controls="site-menu" onclick={() => { open = !open; }}>
      <span class="dr-menu-icon" class:is-open={open} aria-hidden="true"></span>
      {open ? 'Chiudi' : 'Menu'}
    </button>
    <nav id="site-menu" class="dr-menu" class:is-open={open} aria-label="Navigazione principale">
      {#each navigation as link (link.href)}
        <a href={link.href} aria-current={current(link.href)} onclick={() => { open = false; }}>{link.label}</a>
      {/each}
      <a class="dr-menu-contact" href={contactLink.href} aria-current={current(contactLink.href)} onclick={() => { open = false; }}>{contactLink.label}</a>
    </nav>
  </div>
</header>
