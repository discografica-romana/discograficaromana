import type { ChoiceId } from './choices';

export type Answers = Readonly<Partial<Record<string, string | readonly string[]>>>;
export type AnswerOptions = { badInput?: boolean; report?: boolean; removedIndex?: number };
export type AnswerHandler = (id: string, value: string | readonly string[], options?: AnswerOptions) => void;
export type Option = { value: string; label: string; description?: string; diameter?: number; swatch?: string; ratio?: number; when?: Condition };
export type Condition = (answers: Answers) => boolean;
export type Field = {
  id: string;
  label: string | ((answers: Answers) => string);
  required?: boolean | Condition;
  when?: Condition;
  help?: string;
  placeholder?: string;
  summary: string;
  highlight?: Condition;
} & (
  | { type: 'text' | 'textarea' | 'email' | 'tel' | 'url' | 'euro' | 'urls' }
  | { type: 'number'; numeric?: 'integer' | 'positive' | 'minutes' | 'seconds'; allowUnknown?: boolean | Condition; maximumFrom?: string }
  | { type: 'date'; from?: string; allowUnknown?: boolean }
  | { type: 'radio' | 'checkbox' | 'select'; options: readonly Option[]; visual?: 'disc' | 'quantity' | 'swatch' | 'ratio'; exclusive?: string;
      categories?: readonly { id: string; label: string; values: readonly string[] }[] }
);

export type FieldGroup = { id: string; fields: readonly Field[]; when?: Condition; shared?: boolean; title?: string; intro?: string; note?: string; summarize?: boolean };
export type FieldItem = Field | FieldGroup;
export type Step = {
  id: string;
  title: string;
  short?: string;
  heading?: string;
  items: readonly FieldItem[];
  preview?: { choice: string; note: string };
};
export type RequestDefinition<Id extends string = string> = {
  id: Id;
  steps: readonly Step[];
  summary: {
    sections: readonly { id: string; title: string; step: string }[];
  };
};

export type Path = RequestDefinition<ChoiceId> & {
  kicker: string;
  title: string;
  intro: string;
  access: string;
  tags?: readonly string[];
  transfer?: Partial<Record<ChoiceId, readonly string[]>>;
  summary: {
    action: string | ((answers: Answers) => string);
    note?: string | ((answers: Answers) => string | undefined);
  };
};

