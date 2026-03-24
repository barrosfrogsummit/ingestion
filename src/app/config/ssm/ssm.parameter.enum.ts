export enum SsmParameter {
  // Meta API
  META_GRAPH_BASE_URL = '/meta/graph/base/url',
  META_APP_ID = '/meta/app/id',
  META_APP_SECRET = '/meta/app/secret',

  // App
  TZ = 'tz',
  APP_PORT = '/app/port',
  CRON_ROUTINES_ENABLED = '/cron/routines/enabled',

  // Database
  DATABASE_HOST = '/database/host',
  DATABASE_USERNAME = '/database/username',
  DATABASE_PASSWORD = '/database/password',
  DATABASE_SCHEMA = '/database/schema',
  DATABASE_PORT = '/database/port',

  // AWS Athena (DV360)
  AWS_ATHENA_DATABASE = '/publya/aws/aws/athena/database',
  AWS_ATHENA_DATABASE_DV360 = '/publya/aws/aws/athena/database/dv360',
  AWS_ATHENA_REGION = '/publya/aws/aws/athena/region',
  AWS_ATHENA_DATA_CATALOG = '/publya/aws/aws/athena/data/catalog',
  AWS_ATHENA_OUTPUT_QUERY_BUCKET = '/publya/aws/aws/athena/output/query/bucket',
  AWS_ATHENA_WORKGROUP = '/publya/aws/aws/athena/workgroup',
  AWS_ATHENA_REUSE_QUERIES = '/publya/aws/aws/athena/reuse/queries',
  AWS_ATHENA_REUSE_QUERIES_TIME_IN_MINUTES =
    '/publya/aws/aws/athena/reuse/queries/time/in/minutes',
  AWS_BUCKET_NAME = '/publya/aws/bucket/name',
  AWS_RUN_QUERY_REPORT_SNS_TOPIC_ARN = '/kermit/sns/rungooglereport/arn',

  // DV360 / Google
  CLIENT_SUBJECT_EMAIL_DV360 = '/kermit/google/client/subject/v2',
  PARTNER_IDS = '/leap/displayvideo/partners',
  AWS_GOOGLE_CLIENT_SECRETS = '/kermit/google/client/secrets',
  DISPLAY_VIDEO_SCOPE = '/kermit/google/api/displayvideo/scope',
  CLIENT_SUBJECT_EMAIL = '/kermit/google/client/subject',

  // SQS Queues
  INGESTION_CLIENT_QUEUE_URL = '/leap/queues/ingestion/client/url',
  INGESTION_CAMPAIGN_QUEUE_URL = '/leap/queues/ingestion/campaign/url',
  INGESTION_CAMPAIGN_MONTH_QUEUE_URL =
    '/leap/queues/ingestion/campaign/month/url',
  INGESTION_MONTH_DATA_QUEUE_URL = '/leap/queues/ingestion/month-data/url',
}

const nodeEnvsWithDevPrefix = new Set(['local', 'development'])

export const resolveSsmParameterPath = (
  parameter: SsmParameter,
): string => {
  const nodeEnv = (process.env.NODE_ENV ?? '').toLowerCase()

  if (nodeEnvsWithDevPrefix.has(nodeEnv)) {
    if (parameter.startsWith('/dev/')) {
      return parameter
    }

    if (parameter.startsWith('/publya/aws/aws/')) {
      return parameter.replace('/publya/aws/aws/', '/dev/aws/')
    }

    if (parameter.startsWith('/publya/aws/')) {
      return parameter.replace('/publya/aws/', '/dev/aws/publya/')
    }

    if (!parameter.startsWith('/')) {
      return `/dev/${parameter}`
    }

    return `/dev${parameter}`
  }


  return parameter
}
