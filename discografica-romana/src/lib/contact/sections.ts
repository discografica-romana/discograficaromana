import { activeValue, displayAnswer, isAnswered, visibleFields, type Errors } from './form';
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

export function affectedSection(step: Step, before: Answers, after: Answers, errors: Errors) {
  const previous = visibleFields(step.items, before);
  const next = visibleFields(step.items, after);
  return Object.keys(errors).length > 0
    || next.some((field) => !previous.some(({ id }) => id === field.id))
    || previous.some((field) => removedValues(
      activeValue(field, before),
      next.some(({ id }) => id === field.id) ? activeValue(field, after) : undefined
    ).length > 0);
}

export function incompatibleFields(fields: readonly Field[], answers: Answers, before: Errors, after: Errors, source: string) {
  return fields.filter((field) => field.id !== source && after[field.id]
    && after[field.id] !== before[field.id] && isAnswered(activeValue(field, answers)))
    .map(({ id }) => id);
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
