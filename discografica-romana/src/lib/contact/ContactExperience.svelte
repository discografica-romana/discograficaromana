<script lang="ts">
  import { afterNavigate, beforeNavigate, goto } from '$app/navigation';
  import { untrack, type Snippet } from 'svelte';
  import { choices, contactHref, getChoice, type ChoiceId } from './choices';
  import { transferAnswers, type PreparedRequest } from './form';
  import { focusContact as focus } from './focus';
  import { contactPrefill, getPath, suggestedPath } from './paths';
  import { musicStudioPreference, musicStudioPreferenceOptions } from './music-production';
  import type { MusicStudioId } from '$lib/productions/studios';
  import Completion from './Completion.svelte';
  import ExitDialog from './ExitDialog.svelte';
  import VinylSummary from './VinylSummary.svelte';
  import Wizard from './Wizard.svelte';
  import type { Answers } from './types';
  import './contact.css';

  let { initial, prefill = {}, intro, embedded = false }: {
    initial: ChoiceId | undefined;
    prefill?: Answers;
    intro?: Snippet;
    embedded?: boolean;
  } = $props();

  let selected = $state(untrack(() => initial));
  let answers: Answers = $state(untrack(() => prefill));
  let edited = $state(false);
  let completed = $state(false);
  let completionUrl: string | undefined;
  let path = $derived(getPath(selected));
  let wizard: Wizard | undefined = $state();
  const studioPreference = { field: musicStudioPreference, step: 0, options: musicStudioPreferenceOptions };
  const completionCopy = {
    title: 'Richiesta inviata.',
    message: 'Grazie per averci contattato.',
    detail: 'Il nostro team valuterà la tua richiesta e ti ricontatterà per definire insieme i prossimi passi.',
    newRequestLabel: "Invia un'altra richiesta"
  };

  function orientationSuggestion(values: Answers) {
    return getChoice(suggestedPath(values) ?? null);
  }

  type ExitCopy = { title: string; message: string; action: string; continueLabel: string };
  type Exit = ExitCopy & { run: () => void };
  const internalCopy = {
    message: 'Le informazioni specifiche di questo percorso potrebbero andare perse.',
    continueLabel: 'Continua la compilazione'
  };
  const returnPrompt = {
    ...internalCopy,
    title: 'Vuoi tornare alla scelta delle esigenze?',
    action: 'Torna alle esigenze'
  };
  const explorePrompt = {
    ...internalCopy,
    title: 'Vuoi esplorare questo percorso?',
    action: 'Esplora questo percorso'
  };
  const exitPrompt = {
    title: 'Vuoi abbandonare la richiesta?',
    message: 'Hai iniziato a compilare il form. Se esci da questa pagina, le modifiche non verranno conservate.',
    action: 'Esci e abbandona le modifiche',
    continueLabel: 'Continua a compilare'
  };
  let pending = $state.raw<Exit>();
  let approvedUrl: string | undefined;

  function choiceIn(url: URL) {
    return getChoice(url.searchParams.get('richiesta'))?.id;
  }

  export function preferStudio(studio: MusicStudioId) {
    if (selected !== 'produzione' || pending) return;
    wizard?.preferStudio(studio);
    void focus('contact-path-title');
  }

  function setAnswer(id: string, value: string | readonly string[], changed: boolean) {
    answers = { ...answers, [id]: value };
    edited ||= changed;
  }

  function cancelExit() {
    pending = undefined;
  }

  function acceptExit() {
    const exit = pending;
    pending = undefined;
    exit?.run();
  }

  function go(url: URL, replaceState: boolean) {
    approvedUrl = url.href;
    void goto(url, { replaceState, noScroll: !embedded, keepFocus: !embedded }).finally(() => {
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
    if (edited) pending = { ...returnPrompt, run };
    else run();
  }

  function finish(request: PreparedRequest) {
    if (completed || selected !== request.path) return;
    // Staging only. In production, run this transition after a successful send.
    answers = {};
    edited = false;
    selected = undefined;
    completed = true;
    if (!embedded) {
      const url = chooserUrl();
      completionUrl = url.href;
      go(url, true);
    }
  }

  function startNewRequest() {
    completed = false;
    void focus('contact-selector-title');
  }

  function explore(id: string) {
    const choice = getChoice(id);
    if (!choice) return;
    const url = new URL(contactHref(choice.id), location.href);
    pending = { ...explorePrompt, run: () => go(url, true) };
  }

  beforeNavigate((navigation) => {
    const target = navigation.to;
    if (target && target.url.href === approvedUrl) {
      approvedUrl = undefined;
      return;
    }
    if (!selected || !edited) return;

    if (!target) {
      // SvelteKit delegates document exits to the browser's native confirmation.
      if (navigation.type === 'leave') navigation.cancel();
      return;
    }

    if (embedded && !navigation.willUnload && target.url.pathname === navigation.from?.url.pathname) return;

    const selecting = target.route.id === '/contact';
    const destination = selecting ? choiceIn(target.url) : undefined;
    if (!embedded && selecting && destination === selected) return;

    navigation.cancel();
    if (pending) return;
    const copy = !embedded && selecting ? (destination ? explorePrompt : returnPrompt) : exitPrompt;
    pending = {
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
    };
  });

  afterNavigate(({ from, to, type }) => {
    if (embedded) {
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
<div id={embedded ? 'richiesta' : undefined} tabindex="-1"
  class="contact-experience" class:dr-wrap={!embedded} class:dr-page-body={!embedded}>
  {#if completed}
    <Completion copy={completionCopy} onnewrequest={embedded ? undefined : startNewRequest} />
  {:else if path}
    <div class="contact-flow">
      {#if !embedded}<button type="button" class="dr-text-link contact-link contact-return" onclick={returnToChoices}>
        <span aria-hidden="true">←</span> Torna alle esigenze
      </button>{/if}
      {#key selected}
        <section class="contact-panel" aria-labelledby="contact-path-title">
          <Wizard bind:this={wizard} {path} {answers} {embedded} progressName={getChoice(path.id)?.title ?? path.title}
            studioPreference={path.id === 'produzione' ? studioPreference : undefined}
            suggest={path.id === 'orientamento' ? orientationSuggestion : undefined}
            onanswer={setAnswer} onchoose={explore} oncomplete={finish}>
            {#snippet sectionExtra(stepId, locked, hasFields)}
              {#if path?.id === 'vinile' && stepId === 'disc' && (!locked || hasFields)}<VinylSummary {answers} />{/if}
            {/snippet}
          </Wizard>
        </section>
      {/key}
    </div>
  {:else if !embedded}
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

{#if pending}
  <ExitDialog title={pending.title} message={pending.message} action={pending.action}
    continueLabel={pending.continueLabel} oncancel={cancelExit} onaccept={acceptExit} />
{/if}
