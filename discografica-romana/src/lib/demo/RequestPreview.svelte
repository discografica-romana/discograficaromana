<script lang="ts">
  import { goto } from '$app/navigation';
  import Completion from '$lib/contact/Completion.svelte';
  import { requests, type RequestKind } from './requests';

  let { kind, contactLink = false, headingId, onedit, oncomplete }: {
    kind: RequestKind;
    contactLink?: boolean;
    headingId?: string;
    onedit?: () => void;
    oncomplete?: () => void;
  } = $props();
  let example = $derived(requests[kind]);
  let completed = $state(false);

  function finish() {
    if (oncomplete) oncomplete();
    else completed = true;
  }
</script>

{#if completed}
  <Completion onnewrequest={() => { void goto('/contact', { replaceState: true }); }} />
{:else}
  <section class="dr-request">
    <h2 id={headingId} tabindex="-1">{example.title}</h2>
    <p>{example.intro}</p>
    <fieldset class="dr-request-fields">
      <legend class="sr-only">Dati della richiesta</legend>
      {#each example.fields as field (field.label)}
        <label>
          <span>{field.label}</span>
          <input type="text" placeholder={field.placeholder} autocomplete="off" oninput={onedit} />
        </label>
      {/each}
    </fieldset>
    <div class="dr-actions">
      <button class="dr-button dr-button-primary" type="button" onclick={finish}>Invia la richiesta</button>
      {#if contactLink}<a class="dr-text-link" href={'/contact?richiesta=' + kind}>Vai ai contatti</a>{/if}
    </div>
  </section>
{/if}
