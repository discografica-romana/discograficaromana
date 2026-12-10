import { prepareRequest, visibleFields } from '../form';
import { sameAnswer, sectionValidity } from '../sections';
import type { Answers, RequestDefinition } from '../types';
import { publicModules, suggestPublicModules, videoInterestsField, type PublicModule, type PublicPhase } from './catalog';
import type { PublicEntry, PublicRequestKind, PublicStudioPreference } from './entry';
import {
  publicAlternativeForm, publicModulesField, publicPhaseField, publicProjectForm, publicSpacesForm,
  publicStudioField, type PublicSpacePurpose
} from './forms';

export type PublicDraft = Readonly<{
  entry: PublicEntry;
  phase?: PublicPhase;
  skippedPhase: boolean;
  spacePurpose?: PublicSpacePurpose;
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
  if (draft.edited && !confirmed) return { status: 'confirmation-required', draft } as const;
  return { status: 'applied', draft: { ...draft, entry } } as const;
}

export function choosePublicPhase(draft: PublicDraft, phase: PublicPhase | undefined): PublicDraft {
  if (requestKind(draft) !== 'project') return draft;
  if (draft.phase === phase && !draft.skippedPhase) return draft;
  return { ...draft, phase, skippedPhase: false, edited: true };
}

export function skipPublicPhase(draft: PublicDraft): PublicDraft {
  if (requestKind(draft) !== 'project') return draft;
  if (draft.skippedPhase && !draft.phase) return draft;
  return { ...draft, phase: undefined, skippedPhase: true, edited: true };
}

export function choosePublicSpace(draft: PublicDraft, purpose: PublicSpacePurpose | undefined): PublicDraft {
  if (draft.entry.kind !== 'spaces' || draft.spacePurpose === purpose) return draft;
  return { ...draft, spacePurpose: purpose, edited: true };
}

export function setPublicModule(draft: PublicDraft, module: PublicModule, selected: boolean): PublicDraft {
  if (requestKind(draft) !== 'project' || draft.moduleChoices[module] === selected) return draft;
  return { ...draft, moduleChoices: { ...draft.moduleChoices, [module]: selected }, edited: true };
}

export function setPublicStudioPreference(draft: PublicDraft, preference: PublicStudioPreference | null): PublicDraft {
  if (requestKind(draft) !== 'project' || draft.studioPreference === preference) return draft;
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

function requestKind({ entry, spacePurpose }: PublicDraft): PublicRequestKind {
  if (entry.kind !== 'spaces') return entry.kind;
  switch (spacePurpose) {
    case 'use': return 'project';
    case 'visit': return 'visit';
    case 'info': return 'space-info';
    default: return 'spaces';
  }
}

function currentForm(draft: PublicDraft): {
  form: ReturnType<typeof publicProjectForm> | RequestDefinition<Exclude<PublicRequestKind, 'project'>>;
  answers: Answers;
  selectedModules: readonly PublicModule[];
} {
  const kind = requestKind(draft);
  if (kind === 'spaces') return { form: publicSpacesForm, answers: {}, selectedModules: [] };
  if (kind !== 'project') return { form: publicAlternativeForm(kind), answers: draft.fieldAnswers, selectedModules: [] };

  const projectEntry = draft.entry.kind === 'project' ? draft.entry : undefined;
  const contextualModules = projectEntry?.modules ?? (draft.entry.kind === 'spaces' ? ['studio'] : []);
  const selectedModules = publicModules.filter(({ value }) => draft.moduleChoices[value] ?? contextualModules.includes(value))
    .map(({ value }) => value);
  const studio = draft.studioPreference === undefined ? projectEntry?.studioPreference : draft.studioPreference;
  const requirePhase = projectEntry?.start === 'assessment' && !draft.skippedPhase;

  const answers: Answers = {
    ...draft.fieldAnswers,
    [publicPhaseField]: draft.phase,
    [publicModulesField]: selectedModules,
    [publicStudioField]: studio ?? undefined,
    [videoInterestsField]: draft.fieldAnswers[videoInterestsField] ?? projectEntry?.videoInterests
  };
  return { form: publicProjectForm(requirePhase, draft.studioPreference !== undefined || Boolean(projectEntry?.studioPreference)),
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
