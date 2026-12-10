import type { Answers, Condition, Field, FieldItem, Option, Path, RequestDefinition } from './types';
import { numericValue } from './numeric';

export type Errors = Record<string, string>;
export const unknownValue = 'unknown';
export const dependencyErrors = {
  trackCount: 'Il numero di brani per questo intervento non può superare il totale.',
  dateOrder: 'La data di fine non può precedere quella di inizio.'
};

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

export function applies(rule: boolean | Condition | undefined, answers: Answers) {
  return typeof rule === 'function' ? rule(answers) : Boolean(rule);
}

export function visibleOptions(options: readonly Option[], answers: Answers) {
  return options.filter((option) => !option.when || option.when(answers));
}

export function activeValue(field: Field, answers: Answers) {
  const value = answers[field.id];
  if (field.type === 'urls' && typeof value !== 'string') return value?.map((url) => url.trim()).filter(Boolean);
  if ('options' in field && field.options.some((option) => option.when)) {
    const options = visibleOptions(field.options, answers);
    if (typeof value !== 'string') return value?.filter((choice) => options.some(({ value }) => value === choice));
    if (!options.some((option) => option.value === value)) return;
  }
  if ('allowUnknown' in field && value === unknownValue && !applies(field.allowUnknown, answers)) return;
  return value;
}

const invalidUrl = 'Inserisci un link valido, comprensivo di https:// o http://.';

function isHttpUrl(value: string) {
  return /^https?:\/\/[^\s/\\]/i.test(value) && !/[\s\\]/.test(value) && URL.canParse(value);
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

function validationError(field: Field, answers: Answers, badInput: boolean) {
  const value = activeValue(field, answers);
  const required = applies(field.required, answers);
  if (field.type === 'checkbox') {
    const choices = Array.isArray(value) ? value : [];
    if ((required && !choices.length) || choices.some((choice) => !field.options.some(({ value }) => value === choice))
      || (field.exclusive && choices.includes(field.exclusive) && choices.length > 1)) {
      return "Seleziona almeno un'opzione.";
    }
    return;
  }

  if (field.type === 'select' || field.type === 'radio') {
    if ((required || value) && !field.options.some((option) => option.value === value)) {
      return "Seleziona un'opzione.";
    }
    return;
  }

  const raw = typeof value === 'string' ? value : '';
  const text = raw.trim();
  if ('allowUnknown' in field && text === unknownValue) return;
  if (badInput && field.type === 'date') return 'Inserisci una data valida.';
  if (badInput && field.type === 'euro') return 'Inserisci un importo maggiore di zero.';
  if (field.type === 'number' && (badInput || text)) {
    const number = badInput ? NaN : numericValue(text);
    switch (field.numeric) {
      case 'integer':
        if (!Number.isInteger(number) || number <= 0) return 'Inserisci un numero intero maggiore di zero.';
        if (field.maximumFrom && number > numericValue(answers[field.maximumFrom])) {
          return dependencyErrors.trackCount;
        }
        return;
      case 'positive':
        return Number.isFinite(number) && number > 0 ? undefined : 'Inserisci un numero maggiore di zero.';
      case 'minutes':
        return Number.isFinite(number) && number >= 0 ? undefined : 'Inserisci un numero di minuti maggiore o uguale a zero.';
      case 'seconds':
        return Number.isInteger(number) && number >= 0 && number <= 59 ? undefined : 'Inserisci un numero intero di secondi da 0 a 59.';
      default:
        return Number.isFinite(number) ? undefined : 'Inserisci un numero valido.';
    }
  }
  if (!text) return required || raw ? 'Compila questo campo.' : undefined;

  switch (field.type) {
    case 'email':
      if (!isEmail(text)) return 'Inserisci un indirizzo email valido.';
      break;
    case 'url':
      if (!isHttpUrl(text)) return invalidUrl;
      break;
    case 'euro':
      if (!Number.isFinite(numericValue(text)) || numericValue(text) <= 0) return 'Inserisci un importo maggiore di zero.';
      break;
    case 'date': {
      if (!isDate(text)) return 'Inserisci una data valida.';
      const start = field.from ? answers[field.from] : undefined;
      if (typeof start === 'string' && isDate(start) && text.padStart(start.length, '0') < start.padStart(text.length, '0')) {
        return dependencyErrors.dateOrder;
      }
      break;
    }
  }
}

export function validate(items: readonly FieldItem[], answers: Answers, badInputs: ReadonlySet<string> = new Set()): Errors {
  const errors: Errors = {};
  for (const field of visibleFields(items, answers)) {
    if (field.type === 'urls') {
      const urls = answers[field.id];
      if (typeof urls !== 'string') urls?.forEach((value, index) => {
        if (value.trim() && !isHttpUrl(value.trim())) errors[field.id + '-' + index] = invalidUrl;
      });
      continue;
    }
    const error = validationError(field, answers, badInputs.has(field.id));
    if (error) errors[field.id] = error;
  }
  return errors;
}

function allItems(path: RequestDefinition) {
  return path.steps.flatMap((step) => step.items);
}

export function activeAnswers(path: RequestDefinition, answers: Answers): Answers {
  return Object.fromEntries(visibleFields(allItems(path), answers)
    .map((field) => [field.id, activeValue(field, answers)] as const)
    .filter(([, value]) => isAnswered(value)));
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
  // An explicitly mapped answer can become relevant after the destination's branch is chosen.
  return { ...activeAnswers(to, shared), ...extras };
}

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumSignificantDigits: 17 });

export function displayAnswer(field: Field, answers: Answers) {
  const value = activeValue(field, answers);
  if ('options' in field) {
    const selected = typeof value === 'string' ? [value] : value ?? [];
    return field.options.filter((option) => selected.includes(option.value)).map((option) => option.label).join(', ');
  }
  if ('allowUnknown' in field && value === unknownValue) return 'Da definire';
  if (field.type === 'euro') return euro.format(numericValue(value));
  if (field.type === 'date' && typeof value === 'string') return value.split('-').reverse().join('/');
  if (field.type === 'urls' && typeof value !== 'string') return value?.join('\n') ?? '';
  return String(value ?? '').trim();
}

export function prepareRequest<Id extends string>(path: RequestDefinition<Id>, answers: Answers) {
  const active = activeAnswers(path, answers);
  const fields = path.steps.flatMap((step) => visibleFields(step.items, answers));
  const headings = new Map(
    allItems(path).flatMap((item) => 'fields' in item && item.summarize
      ? item.fields.map(({ id }) => [id, { id: item.id, title: item.title }] as const)
      : [])
  );

  const sections = path.summary.sections.map((section) => ({
    ...section,
    entries: fields.filter((field) => field.summary === section.id && Object.hasOwn(active, field.id))
      .map((field) => ({
        id: field.id, label: fieldLabel(field, answers), value: active[field.id],
        display: displayAnswer(field, answers), highlighted: field.highlight?.(answers)
      }))
  })).filter((section) => section.entries.length).map(({ entries, ...section }) => {
    const groups = new Map<string, { id: string; title?: string; entries: typeof entries }>();
    for (const entry of entries) {
      const heading = headings.get(entry.id);
      const id = heading?.id ?? '';
      const group = groups.get(id) ?? { id, title: heading?.title, entries: [] };
      group.entries.push(entry);
      groups.set(id, group);
    }
    return { ...section, entries, groups: [...groups.values()] };
  });
  return { path: path.id, values: active, sections };
}

export type PreparedRequest = ReturnType<typeof prepareRequest<Path['id']>>;
