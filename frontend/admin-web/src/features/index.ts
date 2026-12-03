// Domain feature module boundaries for NarxRadar AI Admin Console.
// Operational modules will be mounted here in Phase 2+.
export const ADMIN_FEATURE_DOMAINS = [
  'catalog-moderation',
  'merchant-governance',
  'pricing-rules',
  'ingestion-pipelines',
] as const;

export type AdminFeatureDomain = (typeof ADMIN_FEATURE_DOMAINS)[number];
