<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import PublicContact from '$lib/contact/public/PublicContact.svelte';

  let { data } = $props();
</script>

<PublicContact initial={data.entry}>
  {#snippet intro()}
    <PageIntro title="Contatti" intro="Raccontaci il tuo progetto. Ti aiuteremo a individuare gli spazi, le competenze e le risorse necessarie per realizzarlo." />
  {/snippet}
</PublicContact>
