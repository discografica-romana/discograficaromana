<script lang="ts">
  import { afterNavigate, beforeNavigate, goto, replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import { tick, untrack, type Snippet } from 'svelte';
  import Completion from '../Completion.svelte';
  import ExitDialog from '../ExitDialog.svelte';
  import { focusContact as focus } from '../focus';
  import { changePublicEntry, createPublicDraft, inspectPublicDraft, setPublicStudioPreference, type PublicDraft } from './draft';
  import { publicAlternativeHrefs, resolvePublicEntry, type PublicEntry, type PublicStudioPreference } from './entry';
  import { publicAlternativeChoices, publicStudioField } from './forms';
  import PublicForm from './PublicForm.svelte';
  import '../contact.css';

  let { initial, intro, embedded = false }: { initial?: PublicEntry; intro?: Snippet; embedded?: boolean } = $props();
  let draft = $state.raw(untrack(() => createPublicDraft(initial ?? resolvePublicEntry(page.url))));
  let view = $derived(inspectPublicDraft(draft));
  let alternatives = $state(false);
  let completed = $state(false);
  let formVersion = $state(0);
  let form: PublicForm | undefined = $state();
  let approvedUrl: string | undefined;
  let pending = $state.raw<{ title: string; message: string; action: string; run: () => void }>();

  function askContext(run: () => void) {
    pending = {
      title: 'Vuoi cambiare il contesto della richiesta?',
      message: 'Le tue scelte e i recapiti saranno conservati. Vedrai le domande pertinenti al nuovo contesto.',
      action: 'Cambia contesto',
      run
    };
  }

  function update(next: PublicDraft) {
    draft = next;
  }

  function openAlternatives() {
    alternatives = true;
    void focus('public-alternative-title');
  }

  function dismissAlternatives(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented || !alternatives || pending) return;
    event.preventDefault();
    alternatives = false;
    void focus('public-alternative-switch');
  }

  function closeSelectorOnCurrentUrl(event: MouseEvent) {
    const link = event.currentTarget;
    if (!(link instanceof HTMLAnchorElement) || link.href !== page.url.href ||
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    alternatives = false;
    void focusFormStart();
  }

  async function focusFormStart() {
    await tick();
    form?.focusStart();
  }

  export function preferStudio(studio: PublicStudioPreference) {
    if (draft.entry.kind !== 'project' || draft.entry.source !== 'produzione' || pending) return;
    const run = async () => {
      if (completed) {
        draft = createPublicDraft(resolvePublicEntry(page.url));
        completed = false;
        formVersion += 1;
      }
      draft = setPublicStudioPreference(draft, studio);
      alternatives = false;
      await tick();
      form?.showStudio();
    };
    if (view.visibleAnswers[publicStudioField] === studio) {
      form?.showStudio();
    } else if (draft.edited) {
      pending = {
        title: 'Vuoi cambiare la preferenza sullo studio?',
        message: 'Le altre risposte resteranno nella bozza.',
        action: 'Cambia preferenza', run
      };
    } else run();
  }

  beforeNavigate((navigation) => {
    const target = navigation.to;
    if (target?.url.href === approvedUrl && approvedUrl) {
      approvedUrl = undefined;
      return;
    }
    if (!draft.edited || completed) return;
    if (!target) {
      if (navigation.type === 'leave') navigation.cancel();
      return;
    }
    const from = navigation.from?.url;
    const samePage = !navigation.willUnload && target.url.pathname === from?.pathname;
    const change = samePage ? changePublicEntry(draft, resolvePublicEntry(target.url)) : undefined;
    if (change && change.status !== 'confirmation-required') return;

    navigation.cancel();
    if (pending) return;
    const run = () => {
      approvedUrl = target.url.href;
      if (navigation.willUnload) {
        draft = createPublicDraft(draft.entry);
        location.assign(target.url);
      } else if (navigation.type === 'popstate') {
        history.go(navigation.delta);
      } else {
        void goto(target.url).finally(() => {
          if (approvedUrl === target.url.href) approvedUrl = undefined;
        });
      }
    };
    if (change?.status === 'confirmation-required' && change.reason === 'answers') pending = {
      title: 'Vuoi abbandonare le risposte di questa tipologia?',
      message: 'Le risposte specifiche di questa richiesta andranno perse. I recapiti e i dati del progetto musicale verranno conservati.',
      action: 'Abbandona e cambia tipologia',
      run
    };
    else if (samePage) askContext(run);
    else pending = {
      title: 'Vuoi abbandonare la richiesta?',
      message: 'Hai iniziato a compilare il form. Se esci da questa pagina, le modifiche non verranno conservate.',
      action: 'Esci e abbandona le modifiche',
      run
    };
  });

  afterNavigate(({ from, to, type }) => {
    approvedUrl = undefined;
    if (!to) return;
    if (type !== 'enter' && from) {
      const entry = resolvePublicEntry(to.url);
      if (from.url.pathname !== to.url.pathname) {
        // SvelteKit can reuse the detail component for another service slug.
        draft = createPublicDraft(entry);
        alternatives = false;
        formVersion += 1;
        completed = false;
        if (embedded && to.url.hash === '#richiesta') void focusFormStart();
      } else if (from.url.search !== to.url.search) {
        const change = changePublicEntry(draft, entry, true);
        if (change.status === 'applied') {
          if (view.form.id !== inspectPublicDraft(change.draft).form.id) formVersion += 1;
          draft = change.draft;
          completed = false;
        }
        if (change.status === 'applied' || alternatives) {
          alternatives = false;
          void focusFormStart();
        }
      }
    }
    if (embedded && type === 'enter' && to.url.hash === '#richiesta') void focusFormStart();
    if (!embedded && type === 'enter' && to.url.searchParams.has('richiesta')) void focusFormStart();
  });

  function complete() {
    if (!inspectPublicDraft(draft).request) return;
    // The form is local only. Use a truthful completion on every build, including staging.
    draft = createPublicDraft(embedded ? resolvePublicEntry(page.url) : resolvePublicEntry(new URL('/contact', page.url)));
    completed = true;
    alternatives = false;
    if (!embedded) replaceState('/contact', {});
  }

  function newRequest() {
    completed = false;
    formVersion += 1;
    void focusFormStart();
  }
</script>

<svelte:window onkeydown={dismissAlternatives} />

{#if !completed}{@render intro?.()}{/if}
<div id={embedded ? 'richiesta' : undefined} tabindex="-1"
  class="contact-experience" class:dr-wrap={!embedded} class:dr-page-body={!embedded}>
  {#if completed}
    <Completion onnewrequest={embedded ? undefined : newRequest} />
  {:else}
    <div class="contact-flow">
      <section class="contact-panel" aria-labelledby="contact-path-title" hidden={alternatives}>
        {#key formVersion}
          <PublicForm bind:this={form} {draft} {view} {embedded} onupdate={update} oncomplete={complete}
            onalternative={!embedded ? openAlternatives : undefined} />
        {/key}
      </section>
      {#if alternatives}
        <section class="contact-panel" aria-labelledby="public-alternative-title">
          <h2 id="public-alternative-title" tabindex="-1">Altre richieste</h2>
          <ul class="contact-choices">
            {#each publicAlternativeChoices as choice (choice.value)}
              <li><a class="contact-choice" href={publicAlternativeHrefs[choice.value]} onclick={closeSelectorOnCurrentUrl}>
                <span class="contact-choice-title">{choice.label}</span><span aria-hidden="true">→</span>
              </a></li>
            {/each}
          </ul>
          <a class="dr-text-link contact-link" href="/contact" onclick={closeSelectorOnCurrentUrl}>Torna al progetto musicale</a>
        </section>
      {/if}
    </div>
  {/if}
</div>

{#if pending}
  <ExitDialog title={pending.title} message={pending.message} action={pending.action}
    continueLabel="Continua a compilare" oncancel={() => { pending = undefined; }}
    onaccept={() => { const confirm = pending; pending = undefined; confirm?.run(); }} />
{/if}
