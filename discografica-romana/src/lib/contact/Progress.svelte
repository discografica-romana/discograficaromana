<script lang="ts">
  import { onMount, tick } from 'svelte';

  let { completed, total, action, ready, onreview }: {
    completed: number;
    total: number;
    action: string;
    ready: boolean;
    onreview: () => void;
  } = $props();
  let label = $derived(`${completed} di ${total} sezioni completate`);
  let bar: HTMLDivElement;
  let floating = $state(false);

  onMount(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const touch = matchMedia('(any-pointer: coarse)');
    const keyboard = (navigator as Navigator & {
      virtualKeyboard?: EventTarget & { boundingRect: DOMRectReadOnly };
    }).virtualKeyboard;
    let viewportWidth = window.innerWidth;
    let viewportHeight = viewport?.height ?? window.innerHeight;
    const panel = bar.closest('.contact-panel');
    let inForm = false;

    function update() {
      bar.style.setProperty('--contact-progress-width', `${root.clientWidth}px`);
      const active = document.activeElement;
      const typing = active instanceof HTMLElement && active.matches('textarea, input:not([type="checkbox"], [type="radio"], [type="date"])');
      if (viewport && viewport.scale === 1) {
        if (viewportWidth !== window.innerWidth) {
          viewportWidth = window.innerWidth;
          viewportHeight = viewport.height;
        } else if (!typing || viewport.height > viewportHeight) {
          viewportHeight = viewport.height;
        }
      }
      // Browser chrome can change the viewport by a small amount without opening the keyboard.
      const keyboardOpen = Boolean(keyboard?.boundingRect.height)
        || Boolean(touch.matches && typing && viewport && viewport.scale === 1 && viewportHeight - viewport.height > 150);
      floating = !keyboardOpen && (!touch.matches || Boolean(viewport || keyboard));
      root.style.setProperty('--contact-progress-offset', floating && inForm ? `${bar.offsetHeight + 8}px` : '0px');
    }

    async function keepFocusVisible(event: FocusEvent) {
      update();
      const target = event.target;
      await tick();
      if (floating && inForm && target instanceof HTMLElement && panel?.contains(target) && !bar.contains(target)
        && document.activeElement === target
        && target.getBoundingClientRect().bottom > bar.getBoundingClientRect().top) {
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }

    const intersection = new IntersectionObserver(([entry]) => {
      inForm = entry.isIntersecting;
      update();
    });
    if (panel) intersection.observe(panel);
    const resize = new ResizeObserver(update);
    resize.observe(bar);
    resize.observe(root);
    viewport?.addEventListener('resize', update);
    keyboard?.addEventListener('geometrychange', update);
    window.addEventListener('resize', update);
    document.addEventListener('focusin', keepFocusVisible);
    update();
    return () => {
      intersection.disconnect();
      resize.disconnect();
      viewport?.removeEventListener('resize', update);
      keyboard?.removeEventListener('geometrychange', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('focusin', keepFocusVisible);
      root.style.removeProperty('--contact-progress-offset');
    };
  });
</script>

<div class="contact-progress" class:contact-progress-floating={floating} bind:this={bar}>
  <p>{label}</p>
  {#if ready}
    <button class="dr-button dr-button-primary" type="button" onclick={onreview}>{action}</button>
  {/if}
  <progress aria-label="Avanzamento della compilazione" aria-valuetext={label} max={total} value={completed}></progress>
</div>
