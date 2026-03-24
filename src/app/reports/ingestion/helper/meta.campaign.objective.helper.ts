import { Logger } from '@nestjs/common'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import UnifiedReportObjective from '../../unified/domain/entity/unified.report.objective.entity'
import IUnifiedReportObjectiveRepository from '../../unified/domain/interface/repository/unified.report.objective.repository.interface'

type ObjectiveResolutionParams = {
  campaignName: string
  campaignExternalId: string
  clientName: string
  clientExternalId: string
  platformName: string
  syncDate: Date
  existingObjective?: UnifiedReportObjective | null
  objectiveRepository: IUnifiedReportObjectiveRepository
  cache: Map<string, UnifiedReportObjective>
}

export default class MetaCampaignObjectiveHelper {
  private static readonly OUTROS_OBJECTIVE_ID = 1
  private static readonly logger = new Logger(MetaCampaignObjectiveHelper.name)
  private static defaultObjectiveCache: UnifiedReportObjective | null = null

  private static readonly KNOWN_OBJECTIVE_MAPPINGS = new Map<string, string>([
    ['cadastro (formulario)', 'Geração de Cadastros'],
    ['cadastro', 'Geração de Cadastros'],
    ['cadastros', 'Geração de Cadastros'],
    ['conversoes', 'Conversões'],
    ['conversao', 'Conversões'],
  ])

  static async resolveObjective(
    params: ObjectiveResolutionParams,
  ): Promise<UnifiedReportObjective> {
    const contextInfo = `client=${params.clientName} (${params.clientExternalId}) | campaign=${params.campaignName} (${params.campaignExternalId}) | platform=${params.platformName} | date=${params.syncDate.toISOString()}`

    const extractedObjective = this.extractObjectiveName(params.campaignName)

    if (!extractedObjective) {
      const fallback = await this.getDefaultObjective(
        params.objectiveRepository,
      )
      this.logger.warn(
        `Objective not extracted (missing pipe), assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
      )
      return fallback
    }

    const normalizedLabel = this.normalizeLabel(extractedObjective)

    if (!normalizedLabel) {
      const fallback = await this.getDefaultObjective(
        params.objectiveRepository,
      )
      this.logger.warn(
        `Objective not extracted (empty segment), assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
      )
      return fallback
    }

    const { targetName, mappedFrom } = this.mapKnownObjective(normalizedLabel)
    const cacheKey = this.normalizeKey(targetName)

    const cachedObjective = params.cache.get(cacheKey)
    if (cachedObjective) {
      if (mappedFrom) {
        this.logger.log(
          `Objective mapped: ${mappedFrom} -> ${cachedObjective.name} (id=${cachedObjective.id}) | ${contextInfo}`,
        )
      } else {
        this.logger.log(
          `Objective found: ${cachedObjective.name} (id=${cachedObjective.id}) | ${contextInfo}`,
        )
      }
      return cachedObjective
    }

    try {
      const objective =
        await params.objectiveRepository.findByNameInsensitive(targetName)

      if (objective) {
        params.cache.set(cacheKey, objective)
        if (mappedFrom) {
          this.logger.log(
            `Objective mapped: ${mappedFrom} -> ${objective.name} (id=${objective.id}) | ${contextInfo}`,
          )
        } else {
          this.logger.log(
            `Objective found: ${objective.name} (id=${objective.id}) | ${contextInfo}`,
          )
        }
        return objective
      }
    } catch (error) {
      const fallback = await this.getDefaultObjective(
        params.objectiveRepository,
      )
      this.logger.warn(
        `Failed to fetch objective "${targetName}", assigned OUTROS (id=${fallback.id}) | ${contextInfo} | error=${(error as Error)?.message ?? error}`,
      )
      return fallback
    }

    const fallback = await this.getDefaultObjective(params.objectiveRepository)
    this.logger.warn(
      `Objective not found (requested="${targetName}"), assigned OUTROS (id=${fallback.id}) | ${contextInfo}`,
    )
    return fallback
  }

  private static extractObjectiveName(
    name: string | null | undefined,
  ): string | null {
    const parts = name.split('|')

    if (parts.length === 0) {
      return null
    }
    return parts[parts.length - 1] ?? null
  }

  private static normalizeLabel(label: string): string {
    return label.replaceAll(/\s+/g, ' ').trim()
  }

  private static normalizeKey(label: string): string {
    return this.normalizeLabel(label)
      .normalize('NFD')
      .replaceAll(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  }

  private static mapKnownObjective(label: string): {
    targetName: string
    mappedFrom?: string
  } {
    const key = this.normalizeKey(label)
    const mappedName = this.KNOWN_OBJECTIVE_MAPPINGS.get(key)

    if (mappedName) {
      return { targetName: mappedName, mappedFrom: label }
    }

    return { targetName: label }
  }

  private static async getDefaultObjective(
    repository: IUnifiedReportObjectiveRepository,
  ): Promise<UnifiedReportObjective> {
    if (this.defaultObjectiveCache) {
      return this.defaultObjectiveCache
    }

    const defaultObjective = await repository.findOne({
      where: { id: this.OUTROS_OBJECTIVE_ID },
    })

    if (!defaultObjective) {
      throw new EntityNotFoundError(UnifiedReportObjective)
    }

    this.defaultObjectiveCache = defaultObjective
    return defaultObjective
  }
}
