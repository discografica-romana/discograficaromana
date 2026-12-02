<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import ContactExperience from '$lib/contact/ContactExperience.svelte';

  let { data } = $props();
</script>

<ContactExperience initial={data.kind} prefill={data.prefill}>
  {#snippet intro()}
    <PageIntro title="Contatti" intro="Raccontaci il tuo progetto. Ti aiuteremo a individuare gli spazi, le competenze e le risorse necessarie per realizzarlo." />
  {/snippet}
</ContactExperience>
