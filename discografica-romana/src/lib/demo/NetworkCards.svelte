<script lang="ts">
  import { collectiveNetwork, scenography } from './places';
</script>

<ul class="dr-resource-list dr-grid dr-grid-three">
  {#each collectiveNetwork as member (member.id)}
    <li>
      {#if member.logo}<img src={member.logo} alt="" loading="lazy" />{/if}
      <h3>{#if member.href}<a href={member.href}>{member.title}</a>{:else}{member.title}{/if}</h3>
      {#if member.activity}<p>{member.activity}</p>{/if}
      <p>{member.summary}</p>
    </li>
  {/each}
  <li><h3>{scenography.title}</h3><p>{scenography.summary}</p></li>
</ul>

<style>
  img {
    display: block;
    max-width: min(100%, 10rem);
    max-height: 3rem;
    object-fit: contain;
    margin-bottom: .75rem;
  }
</style>
