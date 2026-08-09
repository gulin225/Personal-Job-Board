import { WatchlistCompany } from '../types';

/**
 * Public ATS boards verified on 2026-08-09. A company name is not necessarily
 * its ATS token; test the public JSON endpoint before adding a new entry.
 */
export const WATCHLIST_COMPANIES: WatchlistCompany[] = [
  { companyName: 'SpaceX', companySlug: 'spacex', atsProvider: 'greenhouse' },
  { companyName: 'Anduril Industries', companySlug: 'andurilindustries', atsProvider: 'greenhouse' },
  { companyName: 'Astranis', companySlug: 'astranis', atsProvider: 'greenhouse' },
  { companyName: 'Zipline', companySlug: 'flyzipline', atsProvider: 'greenhouse' },
  { companyName: 'Formlabs', companySlug: 'formlabs', atsProvider: 'greenhouse' },
  { companyName: 'Figure AI', companySlug: 'figureai', atsProvider: 'greenhouse' },
  { companyName: 'Redwood Materials', companySlug: 'redwoodmaterials', atsProvider: 'greenhouse' },
  { companyName: 'Lucid Motors', companySlug: 'lucidmotors', atsProvider: 'greenhouse' },
  { companyName: 'Relativity Space', companySlug: 'relativity', atsProvider: 'greenhouse' },
  { companyName: 'Waymo', companySlug: 'waymo', atsProvider: 'greenhouse' },
  { companyName: 'Nuro', companySlug: 'nuro', atsProvider: 'greenhouse' },
  { companyName: 'Verkada', companySlug: 'verkada', atsProvider: 'greenhouse' },
  { companyName: 'Samsara', companySlug: 'samsara', atsProvider: 'greenhouse' },
  { companyName: 'Cloudflare', companySlug: 'cloudflare', atsProvider: 'greenhouse' },
  { companyName: 'Databricks', companySlug: 'databricks', atsProvider: 'greenhouse' },
  { companyName: 'Stripe', companySlug: 'stripe', atsProvider: 'greenhouse' },
  { companyName: 'Figma', companySlug: 'figma', atsProvider: 'greenhouse' },
  { companyName: 'Scale AI', companySlug: 'scaleai', atsProvider: 'greenhouse' },
  { companyName: 'Palantir Technologies', companySlug: 'palantir', atsProvider: 'lever' },
  { companyName: 'Linear', companySlug: 'linear', atsProvider: 'ashby' },
  { companyName: 'OpenAI', companySlug: 'openai', atsProvider: 'ashby' },
  { companyName: 'Shield AI', companySlug: 'shield-ai', atsProvider: 'ashby' },
  { companyName: 'Skydio', companySlug: 'skydio', atsProvider: 'ashby' },
  { companyName: 'Saronic', companySlug: 'saronic', atsProvider: 'ashby' },
  { companyName: 'Ramp', companySlug: 'ramp', atsProvider: 'ashby' },
];
