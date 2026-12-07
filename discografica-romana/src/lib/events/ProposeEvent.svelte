<script lang="ts">
  import { contactHref } from '$lib/contact/choices';
  import { eventsPath } from '$lib/contact/events';
</script>

<section class="dr-section dr-section-line dr-callout">
  <div>
    <h2>Vuoi proporre un evento?</h2>
    <p>Raccontaci l’idea e le competenze che stai cercando.</p>
  </div>
  <a class="dr-button dr-button-outline" href={contactHref(eventsPath.id)}>Parliamone</a>
</section>
