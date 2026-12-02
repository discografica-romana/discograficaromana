<script lang="ts">
  import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
  import { tick, untrack, type Snippet } from 'svelte';
  import RequestPreview from '$lib/demo/RequestPreview.svelte';
  import { choices, contactHref, getChoice, type ChoiceId } from './choices';
  import { transferAnswers } from './form';
  import { contactPrefill, getPath } from './paths';
  import Completion from './Completion.svelte';
  import Wizard from './Wizard.svelte';
  import type { Answers } from './types';
  import './contact.css';

  let { initial, prefill, intro }: { initial: ChoiceId | undefined; prefill: Answers; intro: Snippet } = $props();

  let selected = $state(untrack(() => initial));
  let answers: Answers = $state(untrack(() => prefill));
  let edited = $state(false);
  let completed = $state(false);
  let completionUrl: string | undefined;
  let choice = $derived(getChoice(selected ?? null));
  let path = $derived(getPath(selected));

  type Exit = { title: string; action: string; run: () => void };
  const returnPrompt = {
    title: 'Vuoi tornare alla scelta delle esigenze?',
    action: 'Torna alle esigenze'
  };
  let pending = $state.raw<Exit>();
  let pendingFrom: HTMLElement | null = null;
  let approvedUrl: string | undefined;

  function choiceIn(url: URL) {
    return getChoice(url.searchParams.get('richiesta'))?.id;
  }

  async function focus(id: string) {
    await tick();
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function confirm(exit: Exit) {
    pendingFrom = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pending = exit;
    void focus('contact-confirm');
  }

  async function cancelExit() {
    pending = undefined;
    const target = pendingFrom;
    pendingFrom = null;
    await tick();
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function acceptExit() {
    const exit = pending;
    pending = undefined;
    pendingFrom = null;
    exit?.run();
  }

  function go(url: URL, replaceState: boolean) {
    approvedUrl = url.href;
    void goto(url, { replaceState, noScroll: true, keepFocus: true }).finally(() => {
      if (approvedUrl === url.href) approvedUrl = undefined;
    });
  }

  function chooserUrl() {
    const url = new URL(location.href);
    url.searchParams.delete('richiesta');
    url.searchParams.delete('esigenza');
    url.searchParams.delete('attivita');
    url.searchParams.delete('tipo');
    url.hash = '';
    return url;
  }

  function returnToChoices() {
    const url = chooserUrl();
    const run = () => go(url, true);
    if (edited) confirm({ ...returnPrompt, run });
    else run();
  }

  function finish() {
    // Staging only. In production, run this transition after a successful send.
    const url = chooserUrl();
    answers = {};
    edited = false;
    selected = undefined;
    completionUrl = url.href;
    completed = true;
    go(url, true);
  }

  function startNewRequest() {
    completed = false;
    void focus('contact-selector-title');
  }

  function explore(id: ChoiceId) {
    const url = new URL(contactHref(id), location.href);
    confirm({
      title: 'Vuoi esplorare questo percorso?',
      action: 'Esplora questo percorso',
      run: () => go(url, true)
    });
  }

  beforeNavigate((navigation) => {
    const target = navigation.to;
    if (target && target.url.href === approvedUrl) {
      approvedUrl = undefined;
      return;
    }
    if (!selected || !edited) return;

    if (navigation.willUnload || !target) {
      // SvelteKit delegates document exits to the browser's native confirmation.
      if (navigation.type === 'leave') navigation.cancel();
      return;
    }

    const selecting = target.route.id === '/contact';
    const destination = selecting ? choiceIn(target.url) : undefined;
    if (selecting && destination === selected) return;

    navigation.cancel();
    if (pending) return;
    const copy = selecting && !destination ? returnPrompt : {
      title: 'Vuoi uscire da questo percorso?',
      action: 'Esci dal percorso'
    };
    confirm({
      ...copy,
      run: () => {
        if (navigation.type === 'popstate') {
          approvedUrl = target.url.href;
          history.go(navigation.delta);
        } else {
          go(target.url, false);
        }
      }
    });
  });

  afterNavigate(({ from, to, type }) => {
    const id = to ? choiceIn(to.url) : undefined;
    if (type === 'goto' && to?.url.href === completionUrl && completionUrl) {
      completionUrl = undefined;
      return;
    }
    completionUrl = undefined;
    if (completed) {
      completed = false;
      if (!id) void focus('contact-selector-title');
    }
    if (id !== selected) {
      const previous = selected;
      answers = { ...transferAnswers(path, getPath(id), answers), ...(to ? contactPrefill(to.url.searchParams) : {}) };
      selected = id;
      edited = false;
      void focus(id ? 'contact-path-title' : 'contact-choice-' + previous);
    } else if (id && (type === 'enter' || from?.route.id !== '/contact')) {
      void focus('contact-path-title');
    }
  });
</script>

<div hidden={completed || Boolean(choice)}>{@render intro()}</div>
<div class="dr-wrap dr-page-body contact-experience">
  {#if completed}
    <Completion onnewrequest={startNewRequest} />
  {:else if choice}
    <div class="contact-flow">
      {#if pending}
        <section class="contact-panel contact-confirmation" aria-labelledby="contact-confirm">
          <h2 id="contact-confirm" tabindex="-1">{pending.title}</h2>
          <p>Le informazioni specifiche di questo percorso potrebbero andare perse.</p>
          <div class="dr-actions">
            <button type="button" class="dr-button dr-button-primary" onclick={cancelExit}>Continua la compilazione</button>
            <button type="button" class="dr-button dr-button-outline" onclick={acceptExit}>{pending.action}</button>
          </div>
        </section>
      {/if}

      <div hidden={Boolean(pending)}>
        <button type="button" class="dr-text-link contact-link contact-return" onclick={() => returnToChoices()}>
          <span aria-hidden="true">←</span> Torna alle esigenze
        </button>
        {#key selected}
          {#if path}
            <section class="contact-panel" aria-labelledby="contact-path-title">
              <Wizard {path} {answers} onanswer={(id, value) => {
                answers = { ...answers, [id]: value };
                edited = true;
              }} onchoose={explore} oncomplete={finish} />
            </section>
          {:else if choice.legacy}
            <RequestPreview kind={choice.legacy} headingId="contact-path-title" onedit={() => { edited = true; }} oncomplete={finish} />
          {:else}
            <section class="contact-panel" aria-labelledby="contact-path-title">
              <h2 id="contact-path-title" tabindex="-1">{choice.title}</h2>
              <p>{choice.description}</p>
              <p>Questo percorso è in fase di preparazione. Puoi utilizzare il form di orientamento.</p>
              <div class="dr-actions">
                <a class="dr-button dr-button-primary" href={contactHref('orientamento')} data-sveltekit-replacestate>Vai a Orientamento</a>
              </div>
            </section>
          {/if}
        {/key}
      </div>
    </div>
  {:else}
    <nav class="contact-selector" aria-labelledby="contact-selector-title">
      <h2 id="contact-selector-title" tabindex="-1">Che cosa vuoi realizzare?</h2>
      <ul class="contact-choices">
        {#each choices as item, index (item.id)}
          <li>
            <a id={'contact-choice-' + item.id} class="contact-choice" class:contact-featured={index === 0} href={contactHref(item.id)}
              aria-labelledby={'contact-choice-title-' + item.id} aria-describedby={'contact-choice-description-' + item.id}>
              <span class="contact-choice-copy">
                <span class="contact-choice-title" id={'contact-choice-title-' + item.id}>{item.title}</span>
                <span class="contact-choice-description" id={'contact-choice-description-' + item.id}>{item.description}</span>
              </span>
              <span class="contact-choice-arrow" aria-hidden="true">→</span>
            </a>
          </li>
        {/each}
      </ul>
    </nav>
  {/if}
</div>
