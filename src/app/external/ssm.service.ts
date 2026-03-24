import { Inject, Injectable, Logger } from '@nestjs/common';
import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { ISsmService } from '../domain/interfaces/external/ssm.service.interface';

@Injectable()
export class SsmService implements ISsmService {
  private readonly logger = new Logger(SsmService.name);
  private readonly ssmClient: SSMClient;
  private readonly ssmPrefixes = ['/dev/', '/publya/', '/kermit/', '/leap/'];
  private readonly cacheTtlSeconds = 600;
  private readonly maxNestedResolutionDepth = 10;
  private readonly inflightRequests = new Map<string, Promise<string | null>>();

  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {
    this.ssmClient = new SSMClient({
      region:
        process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1',
    });
  }

  async getParameter(
    parameterName: string,
    withDecryption: boolean = true,
  ): Promise<string | null> {
    const normalizedParameterName = parameterName?.trim();
    if (!normalizedParameterName) {
      return null;
    }

    const parameterKey = this.buildCacheKey(normalizedParameterName, withDecryption);
    const safeParameterLabel = this.toSafeParameterLabel(normalizedParameterName);

    const parameterFromCache = await this.cacheManager.get<string>(parameterKey);
    if (parameterFromCache !== undefined && parameterFromCache !== null) {
      return parameterFromCache;
    }

    const inflightRequest = this.inflightRequests.get(parameterKey);
    if (inflightRequest) {
      return inflightRequest;
    }

    const requestPromise = this.fetchAndCacheParameter(
      normalizedParameterName,
      parameterKey,
      withDecryption,
      safeParameterLabel,
    );

    this.inflightRequests.set(parameterKey, requestPromise);

    try {
      return await requestPromise;
    } finally {
      this.inflightRequests.delete(parameterKey);
    }
  }

  private async fetchAndCacheParameter(
    parameterName: string,
    cacheKey: string,
    withDecryption: boolean,
    safeParameterLabel: string,
  ): Promise<string | null> {
    try {
      const response = await this.ssmClient.send(
        new GetParameterCommand({
          Name: parameterName,
          WithDecryption: withDecryption,
        }),
      );

      const rawValue = response.Parameter?.Value ?? null;
      if (!rawValue) {
        return null;
      }

      const resolvedValue = await this.resolveNestedParameterValue(
        rawValue,
        withDecryption,
      );
      
      await this.cacheManager.set(cacheKey, resolvedValue, this.cacheTtlSeconds);

      return resolvedValue;
    } catch (error) {
      this.logger.error(
        `[SSM ERROR] Failed to retrieve parameter=${safeParameterLabel}`,
        error,
      );
      throw error;
    }
  }

  private async resolveNestedParameterValue(
    value: string,
    withDecryption: boolean,
  ): Promise<string> {
    let currentValue = value;
    const visited = new Set<string>();
    let depth = 0;

    while (this.isSsmPath(currentValue)) {
      if (depth >= this.maxNestedResolutionDepth) {
        return currentValue;
      }

      if (visited.has(currentValue)) {
        return currentValue;
      }

      visited.add(currentValue);
      depth += 1;

      const nestedResponse = await this.ssmClient.send(
        new GetParameterCommand({
          Name: currentValue,
          WithDecryption: withDecryption,
        }),
      );

      const nestedValue = nestedResponse.Parameter?.Value;

      if (!nestedValue) {
        return currentValue;
      }

      currentValue = nestedValue;
    }

    return currentValue;
  }

  private isSsmPath(value: string): boolean {
    return this.ssmPrefixes.some((prefix) => value.startsWith(prefix));
  }

  private buildCacheKey(parameterName: string, withDecryption: boolean): string {
    return `ssm:${withDecryption ? 'dec' : 'plain'}:${parameterName}`;
  }

  private toSafeParameterLabel(parameterName: string): string {
    const parts = parameterName.split('/').filter(Boolean);
    const tail = parts[parts.length - 1] ?? 'unknown';
    return `***${tail.slice(-4)}`;
  }
}
