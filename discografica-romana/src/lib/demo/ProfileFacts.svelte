<script lang="ts">
  import { affiliationText, collectiveProfiles, organizationText, relationshipNames, roleNames, type CollectiveProfile } from './profiles';

  let { profile, showRelationship = false, compact = false }: {
    profile: Partial<CollectiveProfile>;
    showRelationship?: boolean;
    compact?: boolean;
  } = $props();
  const projects = $derived(collectiveProfiles.filter(({ slug, roles }) =>
    profile.projectSlugs?.includes(slug) && roles.includes('artistic-project')));
  const organizations = $derived(profile.organizations?.filter((entry) => !compact || entry.role === 'co-founder'));
</script>

{#if !compact && profile.roles?.length}
  <p>{profile.roles.map((role) => roleNames[role]).join(', ')}</p>
{/if}

<dl>
  {#if showRelationship && profile.relationship}
    <div><dt>Relazione con DR</dt><dd>{relationshipNames[profile.relationship]}</dd></div>
  {/if}
  {#if !compact && profile.skills?.length}
    <div><dt>Competenze</dt><dd>{profile.skills.join(', ')}</dd></div>
  {/if}
  {#if organizations?.length}
    <div>
      <dt>Realtà</dt>
      {#each organizations as entry (entry.organization.id + '-' + entry.role)}
        <dd>{organizationText(entry)}</dd>
      {/each}
    </div>
  {/if}
  {#if !compact && profile.activities?.length}
    <div><dt>Attività</dt><dd>{profile.activities.join(', ')}</dd></div>
  {/if}
  {#if !compact && projects.length}
    <div>
      <dt>Progetti artistici</dt>
      {#each projects as project (project.slug)}
        <dd><a class="dr-text-link" href={'/artists/' + project.slug}>{project.title}</a></dd>
      {/each}
    </div>
  {/if}
  {#if profile.affiliations?.length}
    <div>
      <dt>{profile.affiliations.length === 1 ? 'Etichetta' : 'Affiliazioni discografiche'}</dt>
      {#each profile.affiliations as affiliation (affiliation.label)}
        <dd>{affiliationText(affiliation)}</dd>
      {/each}
    </div>
  {/if}
</dl>

<style>
  p, dd { color: var(--dr-soft); }
  p { margin-top: .35rem; }
  dl > div { margin-block: .6rem; }
  dt { font-weight: 700; }
</style>
