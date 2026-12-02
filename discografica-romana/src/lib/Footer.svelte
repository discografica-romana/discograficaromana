<script lang="ts">
  import { navigation, contactLink } from '$lib/demo/navigation';
  import { host } from '$lib/demo/places';
</script>

<footer class="dr-footer">
  <div class="dr-wrap dr-footer-grid">
    <div>
      <a class="dr-logo" href="/"><img src="/images/logo.png" width="136" height="34" alt="Discografica Romana · Home" /></a>
      <p>Collettivo musicale indipendente.</p>
    </div>
    <nav aria-label="Navigazione nel footer">
      <ul>
        {#each navigation as link (link.href)}
          <li><a href={link.href}>{link.label}</a></li>
        {/each}
      </ul>
    </nav>
    <div class="dr-footer-place">
      <a href={contactLink.href}>{contactLink.label}</a>
      <a href="/studios">Studi</a>
      <a href={host.href}>{host.title} · Formello</a>
    </div>
  </div>
</footer>
