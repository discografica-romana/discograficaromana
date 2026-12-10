import { contentTypes } from './audiovisual-production';
import { musicActivities } from './music-production';
import { studioPrefill } from './studios';
import type { Answers } from './types';

export function contactPrefill(params: URLSearchParams): Answers {
  switch (params.get('richiesta')) {
    case 'produzione': {
      const requested = params.getAll('attivita');
      const selected = musicActivities.map(({ value }) => value).filter((value) => requested.includes(value));
      const activities = selected.filter((value) => value !== 'guidance');
      return { 'music-activities': activities.length ? activities : selected };
    }
    case 'audiovisivo': {
      const requested = params.getAll('tipo');
      return { 'content-types': contentTypes.map(({ value }) => value).filter((value) => requested.includes(value)) };
    }
    default:
      return studioPrefill(params);
  }
}
