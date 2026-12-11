<script lang="ts">
  import { affiliationText, collectiveProfiles, organizationText, profileSecondaryNames, relationshipNames, roleNames, type CollectiveProfile } from './profiles';

  let { profile, showRelationship = false, compact = false, showNames = true, showOrganizations = true }: {
    profile: Partial<CollectiveProfile>;
    showRelationship?: boolean;
    compact?: boolean;
    showNames?: boolean;
    showOrganizations?: boolean;
  } = $props();
  const projects = $derived(collectiveProfiles.filter(({ slug, roles }) =>
    profile.projectSlugs?.includes(slug) && roles.includes('artistic-project')));
  const members = $derived(collectiveProfiles.filter(({ slug, kind }) =>
    kind === 'person' && profile.memberSlugs?.includes(slug)));
  const organizations = $derived(profile.organizations?.filter((entry) => !compact || (entry.role === 'co-founder' && !entry.biographical)));
</script>

{#if showNames && profile.title}
  {#each profileSecondaryNames({ ...profile, title: profile.title }) as name (name)}
    <p>{name}</p>
  {/each}
{/if}

{#if profile.professionalTitle}
  <p>{profile.professionalTitle}</p>
{:else if !compact && profile.roles?.length}
  <p>{profile.roles.map((role) => roleNames[role]).join(', ')}</p>
{/if}

<dl>
  {#if members.length}
    <div>
      <dt>Componenti</dt>
      {#each members as member (member.slug)}
        <dd>{member.title}</dd>
      {/each}
    </div>
  {/if}
  {#if showRelationship && profile.relationship}
    <div><dt>Relazione con DR</dt><dd>{relationshipNames[profile.relationship]}</dd></div>
  {/if}
  {#if !compact && profile.skills?.length}
    <div><dt>Competenze</dt><dd>{profile.skills.join(', ')}</dd></div>
  {/if}
  {#if showOrganizations && organizations?.length}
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
