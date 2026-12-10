<script lang="ts">
  import { publicContactHref } from '$lib/contact/public/entry';
</script>

<section class="dr-section dr-section-line dr-callout">
  <div>
    <h2>Vuoi proporre un evento?</h2>
    <p>Raccontaci l’idea e le competenze che stai cercando.</p>
  </div>
  <a class="dr-button dr-button-outline" href={publicContactHref('evento')}>Parliamone</a>
</section>
