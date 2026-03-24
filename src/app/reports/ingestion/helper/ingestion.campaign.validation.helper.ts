import { Logger } from '@nestjs/common'
import IUnifiedReportObjectiveRepository from '../../unified/domain/interface/repository/unified.report.objective.repository.interface'
import IUnifiedReportVerticalRepository from '../../unified/domain/interface/repository/unified.report.vertical.repository.interface'
import UnifiedReportObjective from '../../unified/domain/entity/unified.report.objective.entity'
import UnifiedReportVertical from '../../unified/domain/entity/unified.report.vertical.entity'
import UnifiedReportObjectiveNotFoundError from 'src/domain/errors/unified.report.objective.not.found.error'
import UnifiedReportVerticalNotFoundError from 'src/domain/errors/unified.report.vertical.not.found.error'
import InvalidMediaPercentageError from 'src/domain/errors/invalid.media.percentage.error'

export default class IngestionCampaignValidationHelper {
  private static readonly logger = new Logger(
    IngestionCampaignValidationHelper.name,
  )

  static async getObjective(
    repository: IUnifiedReportObjectiveRepository,
    id: number,
  ): Promise<UnifiedReportObjective> {
    this.logger.log(`Validating objective with ID ${id}`)
    const objective = await repository.findOne({ where: { id } })
    if (!objective) {
      this.logger.error(`Objective with ID ${id} not found`)
      throw new UnifiedReportObjectiveNotFoundError(id)
    }
    return objective
  }

  static async getVertical(
    repository: IUnifiedReportVerticalRepository,
    id: number,
  ): Promise<UnifiedReportVertical> {
    this.logger.log(`Validating vertical with ID ${id}`)
    const vertical = await repository.findOne({ where: { id } })
    if (!vertical) {
      this.logger.error(`Vertical with ID ${id} not found`)
      throw new UnifiedReportVerticalNotFoundError(id)
    }
    return vertical
  }

  static validateMediaPercentage(value: number): void {
    this.logger.log(`Validating media percentage: ${value}`)
    if (value < 0 || value > 100) {
      this.logger.error(
        `Invalid media_percentage: ${value}. Must be between 0 and 100`,
      )
      throw new InvalidMediaPercentageError(value)
    }
  }

  static async applyDefaultObjective(
    repository: IUnifiedReportObjectiveRepository,
    defaultId: number = 1,
  ): Promise<UnifiedReportObjective | null> {
    this.logger.log(`Fetching default objective with ID ${defaultId}`)
    return await repository.findOne({ where: { id: defaultId } })
  }

  static async applyDefaultVertical(
    repository: IUnifiedReportVerticalRepository,
    defaultId: number = 1,
  ): Promise<UnifiedReportVertical | null> {
    this.logger.log(`Fetching default vertical with ID ${defaultId}`)
    return await repository.findOne({ where: { id: defaultId } })
  }

  static applyDefaultMediaPercentage(): number {
    return 0
  }
}

