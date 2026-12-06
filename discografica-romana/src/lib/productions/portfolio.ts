import type { CollectiveProfile, Link } from '$lib/demo/profiles';
import type { HomeImage } from '$lib/home/media';
import type { ProductionId } from './catalog';

export type PortfolioProject = {
  id: string;
  title: string;
  artistOrClient: string;
  areas: readonly ProductionId[];
  activities: readonly string[];
  people: readonly CollectiveProfile[];
  organizations: readonly { id: string; title: string }[];
  credits: readonly string[];
  image: HomeImage;
  detail?: Link;
  video?: Link;
  editionDetails?: readonly string[];
};

export const portfolio: readonly PortfolioProject[] = [];

// Gli slot neutri appartengono alla revisione interna dello scheletro.
export const showPortfolioPlaceholders = true;
