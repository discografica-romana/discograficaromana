<script lang="ts">
  import { page } from '$app/state';
  import PageIntro from '$lib/demo/PageIntro.svelte';
</script>

<PageIntro title={page.status === 404 ? 'Pagina non trovata' : 'Pagina non disponibile'}
  intro={page.status === 404 ? 'Questa pagina non è disponibile. Puoi riprendere la navigazione dalla home.' : 'Si è verificato un problema durante il caricamento.'}
  back={{ href: '/', label: 'Torna alla home' }} />
