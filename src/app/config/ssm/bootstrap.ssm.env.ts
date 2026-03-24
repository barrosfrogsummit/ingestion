import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm'
import { resolveSsmParameterPath, SsmParameter } from './ssm.parameter.enum'

const nonSsmEnvKeys = new Set([
  'NODE_ENV',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION',
  'AWS_DEFAULT_REGION',
  'AWS_BUCKET_REGION',
])

const supportedSsmPrefixes = ['/dev/', '/publya/', '/kermit/', '/leap/']

const looksLikeSsmPath = (value: string): boolean => {
  return supportedSsmPrefixes.some((prefix) => value.startsWith(prefix))
}

export const loadSsmBackedEnvVariables = async (): Promise<void> => {
  const region =
    process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1'

  const ssmClient = new SSMClient({ region })

  const configuredSsmEntries = Object.keys(SsmParameter).map((key) => {
    const envKey = key as keyof typeof SsmParameter
    return [envKey, resolveSsmParameterPath(SsmParameter[envKey])] as const
  })

  const ssmEnvEntries = Object.entries(process.env).filter(([key, value]) => {
    if (!value) {
      return false
    }

    if (nonSsmEnvKeys.has(key)) {
      return false
    }

    return looksLikeSsmPath(value)
  })

  const allSsmEntries = [
    ...configuredSsmEntries,
    ...(ssmEnvEntries as [string, string][]),
  ]

  const visitedEnvKeys = new Set<string>()

  await Promise.all(
    allSsmEntries.map(async ([key, parameterName]) => {
      if (visitedEnvKeys.has(key)) {
        return
      }

      visitedEnvKeys.add(key)

      try {
        const response = await ssmClient.send(
          new GetParameterCommand({
            Name: parameterName,
            WithDecryption: true,
          }),
        )

        if (response.Parameter?.Value) {
          process.env[key] = response.Parameter.Value
        }
      } catch (error) {
        console.error(
          `[SSM] Failed to fetch parameter for env key "${key}" (${parameterName})`,
          error,
        )
      }
    }),
  )
}
