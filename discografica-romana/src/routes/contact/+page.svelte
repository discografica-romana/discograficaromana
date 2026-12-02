<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import RequestPreview from '$lib/demo/RequestPreview.svelte';
  import { requestKinds, requests } from '$lib/demo/requests';

  let { data } = $props();
  let selected = $derived(data.kind);
</script>

<PageIntro title="Contatti" intro="Scegli il percorso adatto al tuo progetto per vedere come potrebbe essere una prima richiesta." />

<div class="dr-wrap dr-page-body dr-contact-grid">
  <fieldset class="dr-contact-choices">
    <legend>Che cosa vuoi realizzare?</legend>
    {#each requestKinds as kind (kind)}
      <label>
        <input type="radio" name="request-kind" value={kind} bind:group={selected} />
        <span>{requests[kind].label}</span>
      </label>
    {/each}
  </fieldset>

  {#key selected}
    <RequestPreview kind={selected} />
  {/key}
</div>
