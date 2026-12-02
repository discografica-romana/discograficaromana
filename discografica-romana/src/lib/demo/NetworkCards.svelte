<script lang="ts">
  import { host, network } from './places';
</script>

<div class="dr-grid dr-grid-three">
  <article class="dr-panel dr-panel-feature">
    <p class="dr-kicker">Luogo ospitante</p>
    <h3>{host.title}</h3>
    <p>{host.summary}</p>
    <a class="dr-text-link" href={host.href}>Sito di Muziki Factory</a>
  </article>
  {#each network as member (member.title)}
    <article class="dr-panel">
      <p class="dr-kicker">Rete</p>
      <h3>{member.title}</h3>
      <p>{member.summary}</p>
      {#if member.href}
        <a class="dr-text-link" href={member.href}>Sito di {member.title}</a>
      {:else}
        <p class="dr-note">Collegamento ufficiale da confermare.</p>
      {/if}
    </article>
  {/each}
</div>
