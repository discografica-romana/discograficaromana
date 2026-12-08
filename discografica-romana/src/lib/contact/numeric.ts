const complete = /^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;
const unfinished = /^(?:-|[-]?[.,]|-?\d+[.,]|-?(?:\d+(?:[.,]\d+)?|[.,]\d+)[eE][+-]?)$/;

export function numericInput(value: string) {
  const text = value.trim();
  if (!text) return 'empty';
  if (complete.test(text)) return 'complete';
  return unfinished.test(text) ? 'unfinished' : 'invalid';
}

export function numericValue(value: unknown) {
  return typeof value === 'string' && numericInput(value) === 'complete'
    ? Number(value.replace(',', '.'))
    : NaN;
}
