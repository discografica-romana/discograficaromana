<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { services } from '$lib/demo/content';
</script>

<PageIntro title="Produzioni" intro="Attività e competenze per sviluppare un progetto musicale, documentarlo, pubblicarlo o portarlo davanti a un pubblico." />

<div class="dr-wrap dr-page-body">
  <ul class="dr-index">
    {#each services as service (service.slug)}
      <li>
        <a href={'/services/' + service.slug}>
          <h2>{service.title}</h2>
          <p>{service.summary}</p>
        </a>
      </li>
    {/each}
  </ul>
</div>
