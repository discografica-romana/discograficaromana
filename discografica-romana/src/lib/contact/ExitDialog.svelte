<script lang="ts">
  import { onMount } from 'svelte';

  let { title, message, action, continueLabel, oncancel, onaccept }: {
    title: string;
    message: string;
    action: string;
    continueLabel: string;
    oncancel: () => void;
    onaccept: () => void;
  } = $props();

  let dialog: HTMLDialogElement;
  let heading: HTMLHeadingElement;
  let continueButton: HTMLButtonElement;
  let exitButton: HTMLButtonElement;
  let previousFocus: HTMLElement | null;

  onMount(() => {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    heading.focus({ preventScroll: true });
  });

  function cancel(event?: Event) {
    event?.preventDefault();
    dialog.close();
    previousFocus?.focus({ preventScroll: true });
    oncancel();
  }

  function accept() {
    dialog.close();
    onaccept();
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'Escape') event.stopPropagation();
    if (event.key !== 'Tab') return;

    const active = document.activeElement;
    if (event.shiftKey && (active === heading || active === continueButton)) {
      event.preventDefault();
      exitButton.focus();
    } else if (!event.shiftKey && active === exitButton) {
      event.preventDefault();
      continueButton.focus();
    }
  }
</script>

<dialog bind:this={dialog} class="contact-panel contact-confirmation" aria-labelledby="contact-confirm"
  aria-describedby="contact-confirm-description" oncancel={cancel} onkeydown={handleKey}>
  <h2 id="contact-confirm" bind:this={heading} tabindex="-1">{title}</h2>
  <p id="contact-confirm-description">{message}</p>
  <div class="dr-actions">
    <button bind:this={continueButton} type="button" class="dr-button dr-button-primary" onclick={() => cancel()}>
      {continueLabel}
    </button>
    <button bind:this={exitButton} type="button" class="dr-button dr-button-outline" onclick={accept}>{action}</button>
  </div>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    width: min(36rem, calc(100% - 2rem));
    max-height: calc(100dvh - 2rem);
    margin: auto;
    overflow: auto;
    color: var(--text);
  }
  dialog::backdrop { background: rgb(0 0 0 / 75%); }
  h2 { font-size: clamp(1.3rem, 2.4vw, 1.75rem); }
</style>
