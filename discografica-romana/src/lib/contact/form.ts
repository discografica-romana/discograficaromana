import type { Answers, Field, FieldItem, Path } from './types';

export type Errors = Record<string, string>;

export function visibleFields(items: readonly FieldItem[], answers: Answers): Field[] {
  return items.filter((item) => !item.when || item.when(answers)).flatMap((item) =>
    'fields' in item ? item.fields.filter((field) => !field.when || field.when(answers)) : [item]
  );
}

export function fieldLabel(field: Field, answers: Answers) {
  return typeof field.label === 'function' ? field.label(answers) : field.label;
}

export function isAnswered(value: Answers[string]) {
  return typeof value === 'string' ? Boolean(value.trim()) : Boolean(value?.length);
}

function isEmail(value: string) {
  const [local, domain, extra] = value.split('@');
  return extra === undefined
    && /^[^\s.<>(),;:"@\[\]\\]+(?:\.[^\s.<>(),;:"@\[\]\\]+)*$/.test(local)
    && Boolean(domain && /^[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(domain));
}

function isDate(value: string) {
  if (!/^\d{4,}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return Number.isSafeInteger(year) && year > 0 && day > 0 && day <= monthDays[month - 1];
}

function validationError(field: Field, value: Answers[string], badInput: boolean) {
  if (field.type === 'checkbox') {
    const choices = Array.isArray(value) ? value : [];
    if ((field.required && !choices.length) || choices.some((choice) => !field.options.some(({ value }) => value === choice))) {
      return "Seleziona almeno un'opzione.";
    }
    return;
  }

  if (field.type === 'select' || field.type === 'radio') {
    if ((field.required || value) && !field.options.some((option) => option.value === value)) {
      return "Seleziona un'opzione.";
    }
    return;
  }

  const raw = typeof value === 'string' ? value : '';
  const text = raw.trim();
  if (badInput && field.type === 'date') return 'Inserisci una data valida.';
  if (badInput && field.type === 'euro') return 'Inserisci un importo maggiore di zero.';
  if (badInput && field.type === 'number') return 'Inserisci un numero valido.';
  if (!text) return field.required || raw ? 'Compila questo campo.' : undefined;

  switch (field.type) {
    case 'email':
      if (!isEmail(text)) return 'Inserisci un indirizzo email valido.';
      break;
    case 'url':
      if (!/^https?:\/\/[^\s/\\]/i.test(text) || /[\s\\]/.test(text) || !URL.canParse(text)) {
        return 'Inserisci un link valido, comprensivo di https:// o http://.';
      }
      break;
    case 'euro':
      if (!Number.isFinite(Number(text)) || Number(text) <= 0) return 'Inserisci un importo maggiore di zero.';
      break;
    case 'number':
      if (!Number.isFinite(Number(text))) return 'Inserisci un numero valido.';
      break;
    case 'date':
      if (!isDate(text)) return 'Inserisci una data valida.';
      break;
  }
}

export function validate(items: readonly FieldItem[], answers: Answers, badInputs: ReadonlySet<string> = new Set()): Errors {
  const errors: Errors = {};
  for (const field of visibleFields(items, answers)) {
    const error = validationError(field, answers[field.id], badInputs.has(field.id));
    if (error) errors[field.id] = error;
  }
  return errors;
}

function allItems(path: Path) {
  return path.steps.flatMap((step) => step.items);
}

export function activeAnswers(path: Path, answers: Answers): Answers {
  return Object.fromEntries(visibleFields(allItems(path), answers)
    .filter(({ id }) => isAnswered(answers[id]))
    .map(({ id }) => [id, answers[id]]));
}

export function sharedAnswers(path: Path, answers: Answers): Answers {
  const sharedIds = visibleFields(allItems(path).filter((item) => 'fields' in item && item.shared), answers)
    .map(({ id }) => id);
  return Object.fromEntries(Object.entries(activeAnswers(path, answers)).filter(([id]) => sharedIds.includes(id)));
}

export function transferAnswers(from: Path | undefined, to: Path | undefined, answers: Answers): Answers {
  if (!from) return to ? activeAnswers(to, answers) : answers;

  const shared = sharedAnswers(from, answers);
  if (!to) return shared;

  const ids = from.transfer?.[to.id] ?? [];
  const extras = Object.fromEntries(Object.entries(activeAnswers(from, answers)).filter(([id]) => ids.includes(id)));
  return activeAnswers(to, { ...shared, ...extras });
}

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumSignificantDigits: 17 });

export function summarySections(path: Path, answers: Answers) {
  const active = activeAnswers(path, answers);
  const fields = visibleFields(allItems(path), answers);

  return path.summary.sections.map((section) => ({
    ...section,
    entries: fields.filter((field) => field.summary === section.id && Object.hasOwn(active, field.id))
      .map((field) => {
        const value = active[field.id];
        let display: string;
        if ('options' in field) {
          const selected = typeof value === 'string' ? [value] : value ?? [];
          display = field.options.filter((option) => selected.includes(option.value)).map((option) => option.label).join(', ');
        } else if (field.type === 'euro') {
          display = euro.format(Number(value));
        } else if (field.type === 'date' && typeof value === 'string') {
          display = value.split('-').reverse().join('/');
        } else {
          display = String(value).trim();
        }
        return { id: field.id, label: fieldLabel(field, answers), display };
      })
  })).filter((section) => section.entries.length);
}
