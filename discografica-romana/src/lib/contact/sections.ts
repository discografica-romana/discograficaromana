import { activeValue, applies, dependencyErrors, displayAnswer, isAnswered, validate, visibleFields, type Errors } from './form';
import type { Answers, Field, Step } from './types';

type Value = Answers[string];

export function sameAnswer(before: Value, after: Value) {
  if (typeof before === 'string' || typeof after === 'string') return (before ?? '') === (after ?? '');
  const previous = before ?? [];
  const next = after ?? [];
  return previous.length === next.length && previous.every((value, index) => value === next[index]);
}

function removedValues(before: Value, after: Value) {
  const values = (value: Value) => typeof value === 'string' ? [value] : value ?? [];
  return values(before).filter((value) => value.trim() && !values(after).includes(value));
}

export type InactiveResponse = { id: string; values: readonly string[] };

export function inactiveResponses(before: Answers, after: Answers, source: string) {
  return Object.entries(before).flatMap(([id, value]) => {
    const values = removedValues(value, after[id]);
    return id !== source && values.length ? [{ id, values }] : [];
  });
}

export function stillInactive(response: InactiveResponse, active: Answers) {
  return removedValues(response.values, active[response.id]).length > 0;
}

export function removedChoice(field: Field | undefined, before: Value, after: Value) {
  const removed = removedValues(before, after);
  if (removed.length === 1 && field && 'options' in field) {
    return field.options.find((option) => option.value === removed[0])?.label;
  }
}

export function sectionValidity(step: Step, answers: Answers, badInputs: ReadonlySet<string>) {
  const errors = validate(step.items, answers, badInputs);
  return { errors, valid: !Object.keys(errors).length && (!step.preview || isAnswered(answers[step.preview.choice])) };
}

export function newRequirements(step: Step, before: Answers, after: Answers, errors: Errors) {
  const previous = new Map(visibleFields(step.items, before).map((field) => [field.id, field]));
  return visibleFields(step.items, after).filter((field) => errors[field.id] && applies(field.required, after)
    && !applies(previous.get(field.id)?.required, before) && !isAnswered(activeValue(field, after)))
    .map(({ id }) => id);
}

export function dependentErrors(step: Step, answers: Answers, errors: Errors) {
  return visibleFields(step.items, answers).filter((field) => {
    if (!errors[field.id] || !isAnswered(activeValue(field, answers))) return false;
    if (field.type === 'number' && field.maximumFrom) {
      return errors[field.id] === dependencyErrors.trackCount;
    }
    return field.type === 'date' && field.from && errors[field.id] === dependencyErrors.dateOrder;
  }).map(({ id }) => id);
}

export function sectionSummary(step: Step, answers: Answers) {
  return visibleFields(step.items, answers)
    .filter((field) => isAnswered(activeValue(field, answers)))
    .slice(0, 2)
    .map((field) => {
      const value = displayAnswer(field, answers).replace(/\s+/g, ' ');
      return value.length > 58 ? value.slice(0, 57) + '…' : value;
    }).join(' · ');
}
