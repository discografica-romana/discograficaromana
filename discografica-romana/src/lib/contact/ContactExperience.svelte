<script lang="ts">
  import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
  import { tick, untrack, type Snippet } from 'svelte';
  import { choices, contactHref, getChoice, type ChoiceId } from './choices';
  import { transferAnswers } from './form';
  import { focusContact as focus } from './focus';
  import { musicStudioPreference } from './music-production';
  import { contactPrefill, getPath } from './paths';
  import type { MusicStudioId } from '$lib/productions/studios';
  import Completion from './Completion.svelte';
  import Wizard from './Wizard.svelte';
  import type { Answers } from './types';
  import './contact.css';

  let { initial, prefill = {}, intro, embeddedIntro }: {
    initial: ChoiceId | undefined;
    prefill?: Answers;
    intro?: Snippet;
    embeddedIntro?: string;
  } = $props();

  let selected = $state(untrack(() => initial));
  let answers: Answers = $state(untrack(() => prefill));
  let edited = $state(false);
  let completed = $state(false);
  let completionUrl: string | undefined;
  let path = $derived(getPath(selected));

  type Exit = { title: string; action: string; run: () => void };
  const returnPrompt = {
    title: 'Vuoi tornare alla scelta delle esigenze?',
    action: 'Torna alle esigenze'
  };
  let pending = $state.raw<Exit>();
  let pendingFrom: HTMLElement | null = null;
  let pendingScroll: number | undefined;
  let approvedUrl: string | undefined;

  function choiceIn(url: URL) {
    return getChoice(url.searchParams.get('richiesta'))?.id;
  }

  export function preferStudio(studio: MusicStudioId) {
    if (selected !== 'produzione' || pending) return;
    setAnswer(musicStudioPreference, studio);
    void focus('contact-path-title');
  }

  function setAnswer(id: string, value: string | readonly string[]) {
    answers = { ...answers, [id]: value };
    edited = true;
  }

  function confirm(exit: Exit) {
    pendingFrom = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pendingScroll = embeddedIntro ? window.scrollY : undefined;
    pending = exit;
    void focus('contact-confirm');
  }

  async function cancelExit() {
    pending = undefined;
    const target = pendingFrom;
    const scroll = pendingScroll;
    pendingFrom = null;
    pendingScroll = undefined;
    await tick();
    target?.focus({ preventScroll: true });
    if (scroll !== undefined) window.scrollTo({ top: scroll, behavior: 'instant' });
    else target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function acceptExit() {
    const exit = pending;
    pending = undefined;
    pendingFrom = null;
    pendingScroll = undefined;
    exit?.run();
  }

  function go(url: URL, replaceState: boolean) {
    approvedUrl = url.href;
    void goto(url, { replaceState, noScroll: !embeddedIntro, keepFocus: !embeddedIntro }).finally(() => {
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
    answers = {};
    edited = false;
    selected = undefined;
    completed = true;
    if (!embeddedIntro) {
      const url = chooserUrl();
      completionUrl = url.href;
      go(url, true);
    }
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

    if (!target || (navigation.willUnload && !embeddedIntro)) {
      // SvelteKit delegates document exits to the browser's native confirmation.
      if (navigation.type === 'leave') navigation.cancel();
      return;
    }

    if (embeddedIntro && !navigation.willUnload && target.url.pathname === navigation.from?.url.pathname) return;

    const selecting = target.route.id === '/contact';
    const destination = selecting ? choiceIn(target.url) : undefined;
    if (!embeddedIntro && selecting && destination === selected) return;

    navigation.cancel();
    if (pending) return;
    const copy = selecting && !destination ? returnPrompt : {
      title: 'Vuoi uscire da questo percorso?',
      action: 'Esci dal percorso'
    };
    confirm({
      ...copy,
      run: () => {
        if (navigation.willUnload) {
          edited = false;
          location.assign(target.url);
        } else if (navigation.type === 'popstate') {
          approvedUrl = target.url.href;
          history.go(navigation.delta);
        } else {
          go(target.url, false);
        }
      }
    });
  });

  afterNavigate(({ from, to, type }) => {
    if (embeddedIntro) {
      if (type === 'enter' && to?.url.hash === '#richiesta') {
        void focus(completed ? 'richiesta' : 'contact-path-title');
      }
      return;
    }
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

{#if intro}<div hidden={completed || Boolean(path)}>{@render intro()}</div>{/if}
<div id={embeddedIntro ? 'richiesta' : undefined} tabindex="-1"
  class="contact-experience" class:dr-wrap={!embeddedIntro} class:dr-page-body={!embeddedIntro}>
  {#if completed}
    <Completion onnewrequest={embeddedIntro ? undefined : startNewRequest} />
  {:else if path}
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
        {#if !embeddedIntro}<button type="button" class="dr-text-link contact-link contact-return" onclick={() => returnToChoices()}>
          <span aria-hidden="true">←</span> Torna alle esigenze
        </button>{/if}
        {#key selected}
          <section class="contact-panel" aria-labelledby="contact-path-title">
            <Wizard {path} {answers} {embeddedIntro} onanswer={setAnswer} onchoose={explore} oncomplete={finish} />
          </section>
        {/key}
      </div>
    </div>
  {:else if !embeddedIntro}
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
