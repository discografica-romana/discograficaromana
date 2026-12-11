import { prepareRequest, visibleFields } from '../form';
import { sameAnswer, sectionValidity } from '../sections';
import type { Answers, RequestDefinition } from '../types';
import { publicModules, suggestPublicModules, videoInterestsField, type PublicModule, type PublicPhase } from './catalog';
import type { PublicEntry, PublicRequestKind, PublicStudioPreference } from './entry';
import {
  publicAlternativeForm, publicModulesField, publicPhaseField, publicProjectForm, publicSpacesForm,
  publicStudioField
} from './forms';

export type PublicDraft = Readonly<{
  entry: PublicEntry;
  phase?: PublicPhase;
  skippedPhase: boolean;
  moduleChoices: Readonly<Partial<Record<PublicModule, boolean>>>;
  studioPreference?: PublicStudioPreference | null;
  fieldAnswers: Answers;
  edited: boolean;
}>;

export function createPublicDraft(entry: PublicEntry): PublicDraft {
  return { entry, skippedPhase: false, moduleChoices: {}, fieldAnswers: {}, edited: false };
}

export function changePublicEntry(draft: PublicDraft, entry: PublicEntry, confirmed = false) {
  // The resolver emits contextual choices in catalog order, regardless of query order.
  if (JSON.stringify(draft.entry) === JSON.stringify(entry)) return { status: 'unchanged', draft } as const;
  const next = { ...draft, entry };
  const previousKind = draft.entry.kind;
  const nextKind = entry.kind;
  const discarded = previousKind !== 'project' && previousKind !== 'spaces' && previousKind !== nextKind
    ? visibleFields(publicAlternativeForm(previousKind).steps[0].items, draft.fieldAnswers)
      .filter(({ id }) => {
        const answer = draft.fieldAnswers[id];
        return typeof answer === 'string' ? Boolean(answer.trim()) : Boolean(answer?.length);
      })
    : [];
  if (!confirmed) {
    if (discarded.length) return { status: 'confirmation-required', reason: 'answers', draft } as const;
    if (draft.edited && previousKind === 'project' && nextKind === 'project' && entry.source !== 'generic') {
      return { status: 'confirmation-required', reason: 'context', draft } as const;
    }
  }
  const fieldAnswers = { ...draft.fieldAnswers };
  for (const { id } of discarded) delete fieldAnswers[id];
  return { status: 'applied', draft: { ...next, fieldAnswers } } as const;
}

export function choosePublicPhase(draft: PublicDraft, phase: PublicPhase | undefined): PublicDraft {
  if (draft.entry.kind !== 'project') return draft;
  if (draft.phase === phase && !draft.skippedPhase) return draft;
  return { ...draft, phase, skippedPhase: false, edited: true };
}

export function skipPublicPhase(draft: PublicDraft): PublicDraft {
  if (draft.entry.kind !== 'project') return draft;
  if (draft.skippedPhase) return draft;
  return { ...draft, phase: undefined, skippedPhase: true, edited: true };
}

export function setPublicModule(draft: PublicDraft, module: PublicModule, selected: boolean): PublicDraft {
  if (draft.entry.kind !== 'project' || draft.moduleChoices[module] === selected) return draft;
  return { ...draft, moduleChoices: { ...draft.moduleChoices, [module]: selected }, edited: true };
}

export function setPublicStudioPreference(draft: PublicDraft, preference: PublicStudioPreference | null): PublicDraft {
  if (draft.entry.kind !== 'project' || draft.studioPreference === preference) return draft;
  return { ...draft, studioPreference: preference, edited: true };
}

export function setPublicAnswer(draft: PublicDraft, id: string, value: string | readonly string[]): PublicDraft {
  const { form, answers } = currentForm(draft);
  // Phase, modules and preference have explicit transitions and separate state.
  if (id === publicPhaseField || id === publicModulesField || id === publicStudioField) return draft;
  const field = form.steps.flatMap(({ items }) => visibleFields(items, answers)).find((item) => item.id === id);
  if (!field || form.id === 'spaces' || (field.type === 'checkbox') !== Array.isArray(value)) return draft;
  if (Object.hasOwn(draft.fieldAnswers, id) && sameAnswer(draft.fieldAnswers[id], value)) return draft;
  return { ...draft, fieldAnswers: { ...draft.fieldAnswers, [id]: value }, edited: true };
}

function currentForm(draft: PublicDraft): {
  form: ReturnType<typeof publicProjectForm> | RequestDefinition<Exclude<PublicRequestKind, 'project'>>;
  answers: Answers;
  selectedModules: readonly PublicModule[];
} {
  const kind = draft.entry.kind;
  if (kind === 'spaces') return { form: publicSpacesForm, answers: {}, selectedModules: [] };
  if (kind !== 'project') return { form: publicAlternativeForm(kind), answers: draft.fieldAnswers, selectedModules: [] };

  const projectEntry = draft.entry;
  const contextualModules = projectEntry.modules ?? [];
  const selectedModules = publicModules.filter(({ value }) => draft.moduleChoices[value] ?? contextualModules.includes(value))
    .map(({ value }) => value);
  const studio = draft.studioPreference === undefined ? projectEntry.studioPreference : draft.studioPreference;

  const answers: Answers = {
    ...draft.fieldAnswers,
    [publicPhaseField]: draft.phase,
    [publicModulesField]: selectedModules,
    [publicStudioField]: studio ?? undefined,
    [videoInterestsField]: draft.fieldAnswers[videoInterestsField] ?? projectEntry.videoInterests
  };
  return { form: publicProjectForm(draft.studioPreference !== undefined || Boolean(projectEntry.studioPreference)),
    answers, selectedModules };
}

export function inspectPublicDraft(draft: PublicDraft) {
  const { form, answers, selectedModules } = currentForm(draft);
  const visible = form.steps.map((step) => visibleFields(step.items, answers));
  const answered = visible.flat().filter(({ id }) => answers[id] !== undefined);
  const visibleAnswers: Answers = Object.fromEntries(answered.map(({ id }) => [id, answers[id]]));
  const normalized: Answers = Object.fromEntries(answered.map(({ id, type }) => {
    const value = answers[id];
    return [id, typeof value === 'string' && type !== 'radio' && type !== 'select' ? value.trim() : value];
  }));
  const badInputs = new Set<string>();
  const sections = form.steps.map((step, index) => ({
    id: step.id,
    fields: visible[index],
    ...sectionValidity(step, normalized, badInputs)
  }));
  const ready = form.id !== 'spaces' && sections.every(({ valid }) => valid);
  const prepared = prepareRequest(form, normalized);
  return {
    form,
    sections,
    visibleAnswers,
    selectedModules,
    suggestedModules: form.id === 'project' ? suggestPublicModules(draft.phase) : [],
    summary: prepared.sections,
    request: ready ? prepared : undefined
  };
}
