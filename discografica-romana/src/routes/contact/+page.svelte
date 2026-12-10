<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import PublicContact from '$lib/contact/public/PublicContact.svelte';

  let { data } = $props();
</script>

<PublicContact initial={data.entry}>
  {#snippet intro()}
    <PageIntro title="Contatti" intro="Ti aiutiamo a individuare gli spazi, le competenze e le risorse di cui hai bisogno." />
  {/snippet}
</PublicContact>
