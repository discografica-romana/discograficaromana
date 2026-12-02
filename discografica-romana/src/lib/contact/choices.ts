import type { RequestKind } from '$lib/demo/requests';

type Choice = { id: string; title: string; description: string; legacy?: RequestKind };

export const choices = [
  { id: 'progetto-musicale', title: 'Sviluppare un progetto musicale', description: 'Costruire un percorso di produzione su misura, coinvolgendo le competenze necessarie dalla prima idea alla pubblicazione.' },
  { id: 'residenza', title: 'Una residenza artistica', description: 'Sviluppare un progetto musicale attraverso un periodo di lavoro condiviso.' },
  { id: 'produzione', title: 'Una produzione musicale', description: 'Dalla scrittura e registrazione al mix e mastering.', legacy: 'produzione' },
  { id: 'vinile', title: 'Un disco in vinile', description: "Realizzare e personalizzare un'edizione fisica." },
  { id: 'audiovisivo', title: 'Foto, video e live session', description: 'Produrre contenuti visivi, videoclip o sessioni dal vivo.', legacy: 'audiovisivo' },
  { id: 'uscita', title: "Un'uscita discografica", description: 'Preparare e distribuire una pubblicazione musicale.', legacy: 'uscita' },
  { id: 'evento', title: 'Un evento o progetto culturale', description: "Progettare e realizzare un'iniziativa musicale o culturale.", legacy: 'evento' },
  { id: 'studi', title: 'Utilizzare o visitare gli studi', description: 'Conoscere gli spazi, le attrezzature e le possibilità di utilizzo.' },
  { id: 'collaborazione', title: 'Collaborare con Discografica Romana', description: 'Proporre una collaborazione artistica o professionale.', legacy: 'altro' },
  { id: 'orientamento', title: 'Ho bisogno di orientamento', description: "Parlare di un'idea o richiedere informazioni." }
] as const satisfies readonly Choice[];

export type ChoiceId = (typeof choices)[number]['id'];

export function getChoice(value: string | null): (Choice & { id: ChoiceId }) | undefined {
  return choices.find((choice) => choice.id === value || ('legacy' in choice && choice.legacy === value));
}

export function contactHref(...[id, purpose]: [ChoiceId] | ['studi', 'use' | 'visit']) {
  return '/contact?richiesta=' + id + (purpose ? '&esigenza=' + purpose : '');
}
