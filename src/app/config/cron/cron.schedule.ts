export const CronSchedule = {
  // Ingestion — Orchestrators
  SYNC_INGESTION_CLIENT_CAMPAIGNS: {
    name: 'sync-ingestion-client-campaigns-worker',
    expression: '0 22 * * *',
  },
  SYNC_INGESTION_CAMPAIGN_MONTHS: {
    name: 'sync-ingestion-client-campaign-months-worker',
    expression: '0 1 * * *',
  },
  SYNC_INGESTION_CAMPAIGN_DATA: {
    name: 'sync-ingestion-campaign-data-worker',
    expression: '0 3 * * *',
  },
  SYNC_INGESTION_META_CLIENTS: {
    name: 'sync-ingestion-meta-clients-worker',
    expression: '0 3 * * *',
  },
  SYNC_INGESTION_DV360_CLIENTS: {
    name: 'sync-ingestion-dv360-clients-worker',
    expression: '0 3 * * *',
  },
} as const
