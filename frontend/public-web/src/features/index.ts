// Domain feature module boundaries for NarxRadar AI Public Web.
// Feature modules (catalog, comparison, price-alerts, merchants) will be mounted here in Phase 2+.
export const PUBLIC_FEATURE_DOMAINS = [
  'catalog',
  'comparison',
  'price-alerts',
  'merchants',
] as const;

export type PublicFeatureDomain = (typeof PUBLIC_FEATURE_DOMAINS)[number];
