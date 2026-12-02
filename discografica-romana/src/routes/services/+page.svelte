<script lang="ts">
  import PageIntro from '$lib/demo/PageIntro.svelte';
  import { services } from '$lib/demo/content';
  import { contactHref } from '$lib/contact/choices';
  import { projectPath } from '$lib/contact/paths';
</script>

<PageIntro title="Produzioni" intro="Attività e competenze per sviluppare un progetto musicale, documentarlo, pubblicarlo o portarlo davanti a un pubblico." />

<div class="dr-wrap dr-page-body">
  <a class="dr-button dr-button-primary project-link" href={contactHref(projectPath.id)}>{projectPath.access}</a>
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

<style>
  .project-link { margin-bottom: 1.35rem; }
</style>
