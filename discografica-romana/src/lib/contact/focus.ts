import { tick } from 'svelte';

export async function focusContact(id: string, block: ScrollLogicalPosition = 'start') {
  await tick();
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block, behavior: 'instant' });
}
