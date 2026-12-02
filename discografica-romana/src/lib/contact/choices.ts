import type { RequestKind } from '$lib/demo/requests';
import type { contentTypes } from './audiovisual-production';
import type { musicActivities } from './music-production';

type Choice = { id: string; title: string; description: string; legacy?: RequestKind };

export const choices = [
  { id: 'progetto-musicale', title: 'Sviluppare un progetto musicale', description: 'Costruire un percorso di produzione su misura, coinvolgendo le competenze necessarie dalla prima idea alla pubblicazione.' },
  { id: 'residenza', title: 'Una residenza artistica', description: 'Sviluppare un progetto musicale attraverso un periodo di lavoro condiviso.' },
  { id: 'produzione', title: 'Una produzione musicale', description: 'Dalla scrittura e registrazione al mix e mastering.' },
  { id: 'vinile', title: 'Un disco in vinile', description: "Realizzare e personalizzare un'edizione fisica." },
  { id: 'audiovisivo', title: 'Foto, video e live session', description: 'Produrre contenuti visivi, videoclip o sessioni dal vivo.' },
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

export function contactHref(...[id, preselection]: [ChoiceId] | ['studi', 'use' | 'visit']
  | ['produzione', readonly (typeof musicActivities)[number]['value'][]]
  | ['audiovisivo', readonly (typeof contentTypes)[number]['value'][]]) {
  const params = new URLSearchParams({ richiesta: id });
  if (id === 'studi' && preselection) params.set('esigenza', preselection);
  if (id === 'produzione' && preselection) {
    for (const activity of preselection) params.append('attivita', activity);
  }
  if (id === 'audiovisivo' && preselection) {
    for (const type of preselection) params.append('tipo', type);
  }
  return '/contact?' + params;
}
