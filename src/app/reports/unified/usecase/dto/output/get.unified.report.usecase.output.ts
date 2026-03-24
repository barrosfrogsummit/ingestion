import UnifiedReportCampaign from '../../../domain/entity/unified.report.campaign.entity'
import UnifiedReport from '../../../domain/entity/unified.report.entity'
import UnifiedReportStatusHelper from '../../helper/unified.report.status.helper'
import { UnifiedReportStatus } from '../../enums/unified.report.status.enum'

class CampaignResponseDto {
  platform: { id: number; name: string | null }
  client: { id: string | null; name: string | null }
  external: { id: number | null; name: string | null }
  objective: { id: number; name: string } | null
  vertical: { id: number; name: string } | null
  midiaPercentage: number
}

class SettingResponseDto {
  id: number
  enabled: boolean
}

export class GetUnifiedReportUseCaseOutput {
  name: string
  startDate: string
  endDate: string
  campaigns: CampaignResponseDto[]
  settings: SettingResponseDto[]
  status?: string
  url: string
  hash: string
  createdAt: Date
  updatedAt: Date

  public constructor(entity: UnifiedReport) {
    this.name = entity.name
    this.url = entity.url
    this.hash = entity.hash

    this.startDate = this.formatDateToString(new Date(entity.startDate))
    this.endDate = this.formatDateToString(new Date(entity.endDate))
    this.campaigns = this.mapCampaignsToDto(entity.campaigns)
    this.settings = entity.settings
    this.createdAt = new Date(entity.createdAt)
    this.updatedAt = new Date(entity.updatedAt)

    const statusId = UnifiedReportStatusHelper.getStatus(
      new Date(entity.startDate),
      new Date(entity.endDate),
    )
    this.status = UnifiedReportStatus[statusId]
  }

  private mapCampaignsToDto(
    campaigns: UnifiedReportCampaign[],
  ): CampaignResponseDto[] {
    if (!campaigns) {
      return []
    }

    return campaigns.map((campaign) => {
      const { ingestionCampaign } = campaign
      const { client } = ingestionCampaign ?? {}
      const { platform } = client ?? {}

      return {
        platform: {
          id: platform?.id,
          name: platform?.name ?? null,
        },
        client: {
          id: client?.externalId ?? null,
          name: client?.clientName ?? null,
        },
        external: {
          id: ingestionCampaign?.id ?? null,
          name: ingestionCampaign?.name ?? null,
        },
        objective: ingestionCampaign?.objective
          ? {
              id: ingestionCampaign.objective.id,
              name: ingestionCampaign.objective.name,
            }
          : null,
        vertical: ingestionCampaign?.vertical
          ? {
              id: ingestionCampaign.vertical.id,
              name: ingestionCampaign.vertical.name,
            }
          : null,
        midiaPercentage: Number(ingestionCampaign?.mediaPercentage ?? 0),
      }
    })
  }

  private formatDateToString(date: Date): string {
    return date.toISOString().split('T')[0]
  }
}
