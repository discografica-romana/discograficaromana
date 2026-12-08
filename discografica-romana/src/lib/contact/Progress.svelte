<script lang="ts">
  import { onMount } from 'svelte';

  let { name, completed, total }: { name: string; completed: number; total: number } = $props();
  let label = $derived(`${completed} di ${total} sezioni completate`);
  let bar: HTMLDivElement;
  let visible = $state(false);

  onMount(() => {
    const root = document.documentElement;
    const panel = bar.closest('.contact-panel');
    const title = panel?.querySelector('#contact-path-title');
    const siteHeader = document.querySelector('.dr-header');
    if (!panel || !title || !siteHeader) return;

    function update() {
      if (!panel || !title || !siteHeader) return;
      const top = siteHeader.getBoundingClientRect().bottom;
      const height = bar.offsetHeight;
      visible = title.getBoundingClientRect().bottom <= top
        && panel.getBoundingClientRect().bottom > top + height;
      bar.style.setProperty('--contact-header-top', `${top}px`);
      root.style.setProperty('--contact-header-height', `${height}px`);
      root.style.setProperty('--contact-site-header-bottom', `${top}px`);
    }

    let focusFrame = 0;
    function keepFocusVisible(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !panel?.contains(target)) return;
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(() => {
        if (visible && document.activeElement === target
          && target.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    }

    const resize = new ResizeObserver(update);
    for (const element of [bar, panel, title, siteHeader]) resize.observe(element);
    const intersection = new IntersectionObserver(update);
    intersection.observe(panel);
    intersection.observe(title);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('focusin', keepFocusVisible);
    update();
    return () => {
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', keepFocusVisible);
      cancelAnimationFrame(focusFrame);
      root.style.removeProperty('--contact-header-height');
      root.style.removeProperty('--contact-site-header-bottom');
    };
  });
</script>

<div class="contact-header" class:contact-header-visible={visible} bind:this={bar}>
  <div class="contact-header-content dr-wrap">
    <p class="contact-header-name">{name}</p>
    <p class="contact-header-count">{label}</p>
    <progress aria-label="Avanzamento della compilazione" aria-valuetext={label} max={total} value={completed}></progress>
  </div>
</div>
