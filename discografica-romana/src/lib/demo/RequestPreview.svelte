<script lang="ts">
  import { requests, type RequestKind } from './requests';

  let { kind, contactLink = false }: { kind: RequestKind; contactLink?: boolean } = $props();
  let example = $derived(requests[kind]);
  let tested = $state(false);
</script>

<section class="dr-request">
  <p class="dr-kicker">Anteprima dimostrativa</p>
  <h2>{example.title}</h2>
  <p>{example.intro}</p>
  <p class="dr-note">Usa dati di fantasia. L’anteprima non invia né salva informazioni.</p>
  <fieldset class="dr-request-fields">
    <legend class="sr-only">Campi di esempio</legend>
    {#each example.fields as field (field.label)}
      <label>
        <span>{field.label}</span>
        <input type="text" placeholder={field.placeholder} autocomplete="off" />
      </label>
    {/each}
  </fieldset>
  <div class="dr-actions">
    <button class="dr-button dr-button-primary" type="button" onclick={() => { tested = true; }}>Prova l’anteprima</button>
    {#if contactLink}<a class="dr-text-link" href={'/contact?richiesta=' + kind}>Vai ai contatti</a>{/if}
  </div>
  <div class="dr-request-status" role="status">{tested ? 'Anteprima conclusa. Nessuna richiesta è stata inviata.' : ''}</div>
</section>
