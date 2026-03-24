import { Logger } from '@nestjs/common'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import UnifiedReportVertical from '../../unified/domain/entity/unified.report.vertical.entity'
import IUnifiedReportVerticalRepository from '../../unified/domain/interface/repository/unified.report.vertical.repository.interface'

type VerticalResolutionParams = {
  campaignName: string
  campaignExternalId: string
  clientName: string
  clientExternalId: string
  syncDate: Date
  existingVertical?: UnifiedReportVertical | null
  verticalRepository: IUnifiedReportVerticalRepository
  cache: Map<string, UnifiedReportVertical>
}

export default class MetaCampaignVerticalHelper {
  private static readonly OUTROS_VERTICAL_ID = 1
  private static readonly logger = new Logger(MetaCampaignVerticalHelper.name)
  private static defaultVerticalCache: UnifiedReportVertical | null = null

  static async resolveVertical(
    params: VerticalResolutionParams,
  ): Promise<UnifiedReportVertical> {
    const contextInfo = `cliente=${params.clientName} (${params.clientExternalId}) | campanha=${params.campaignName} (${params.campaignExternalId}) | data=${params.syncDate.toISOString()}`

    const extracted = this.extractVerticalName(params.campaignName)

    if (!extracted) {
      const fallback = await this.getDefaultVertical(params.verticalRepository)
      this.logger.warn(
        `Failed to extract vertical (missing pipe), assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
      )
      return fallback
    }

    const normalized = this.normalizeName(extracted)

    if (normalized.length === 0) {
      const fallback = await this.getDefaultVertical(params.verticalRepository)
      this.logger.warn(
        `Failed to extract vertical (empty segment), assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
      )
      return fallback
    }

    const cacheKey = normalized.toLowerCase()

    const cached = params.cache.get(cacheKey)

    if (cached) {
      this.logger.log(
        `Vertical resolved from cache: ${cached.name} (id=${cached.id}) | ${contextInfo}`,
      )
      return cached
    }

    const found =
      await params.verticalRepository.findByNameInsensitive(normalized)

    if (found) {
      params.cache.set(cacheKey, found)
      this.logger.log(
        `Vertical found in repository: ${found.name} (id=${found.id}) | ${contextInfo}`,
      )
      return found
    }

    try {
      const created = await params.verticalRepository.saveOne({
        name: normalized,
      })
      params.cache.set(cacheKey, created)
      this.logger.log(
        `Vertical created: ${created.name} (id=${created.id}) | ${contextInfo}`,
      )
      return created
    } catch (error) {
      this.logger.warn(
        `falhaAoCriarVertical: ${(error as Error)?.message ?? error} | ${contextInfo}`,
      )
      const retryFound =
        await params.verticalRepository.findByNameInsensitive(normalized)
      if (retryFound) {
        params.cache.set(cacheKey, retryFound)
        this.logger.log(
          `Vertical found on retry: ${retryFound.name} (id=${retryFound.id}) | ${contextInfo}`,
        )
        return retryFound
      }
      const fallback = await this.getDefaultVertical(params.verticalRepository)
      this.logger.warn(
        `Failed to create vertical, assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
      )
      return fallback
    }
  }

  private static extractVerticalName(
    name: string | null | undefined,
  ): string | null {
    const firstPipeIndex = name.indexOf('|')
    if (firstPipeIndex === -1) {
      return null
    }

    const afterFirstPipe = name.substring(firstPipeIndex + 1)
    const verticalSegment = afterFirstPipe.split('|')[0]

    return verticalSegment ?? null
  }

  private static normalizeName(name: string): string {
    return name.replaceAll(/\s+/g, ' ').trim()
  }

  private static async getDefaultVertical(
    repository: IUnifiedReportVerticalRepository,
  ): Promise<UnifiedReportVertical> {
    if (this.defaultVerticalCache) {
      return this.defaultVerticalCache
    }

    const defaultVertical = await repository.findOne({
      where: { id: this.OUTROS_VERTICAL_ID },
    })

    if (!defaultVertical) {
      throw new EntityNotFoundError(UnifiedReportVertical)
    }

    this.defaultVerticalCache = defaultVertical
    return defaultVertical
  }
}
