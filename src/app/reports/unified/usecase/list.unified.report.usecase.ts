import { Inject, Injectable, Logger } from '@nestjs/common'
import ListUnifiedReportUseCaseInput from './dto/input/list.unified.report.usecase.input'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import ListUnifiedReportUseCaseOutput, {
  FormattedItem,
} from './dto/output/list.unified.report.usecase.output'
import { UnifiedReportRepositoryToken } from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'
import UnifiedReportStatusHelper from './helper/unified.report.status.helper'
import { UnifiedReportStatus } from './enums/unified.report.status.enum'
@Injectable()
export default class ListUnifiedREportUsecase
  implements
    IUseCase<ListUnifiedReportUseCaseInput, ListUnifiedReportUseCaseOutput>
{
  constructor(
    @Inject(UnifiedReportRepositoryToken)
    private readonly unifiedReportRepository: IUnifiedReportRepository,
  ) {}

  private readonly logger = new Logger(ListUnifiedREportUsecase.name)
  async run(
    input: ListUnifiedReportUseCaseInput,
  ): Promise<ListUnifiedReportUseCaseOutput> {
    this.logger.log('Starting ListUnifiedREportUsecase')

    const unifieds = await this.unifiedReportRepository.findAndFilter({
      ...input,
      filters: {
        name: input.name,
        startDate: input.startDate,
        endDate: input.endDate,
        platformIds: input.platformIds,
        clientIds: input.clientIds,
        reportUrl: input.reportUrl,
        statusIds: input.statusIds,
      },
    })

    const formattedItems: FormattedItem[] = unifieds.items.reduce(
      (acc, report) => {
        const statusId = UnifiedReportStatusHelper.getStatus(
          new Date(report.startDate),
          new Date(report.endDate),
        )

        if (
          input.statusIds &&
          input.statusIds.length > 0 &&
          !input.statusIds.includes(statusId)
        ) {
          return acc
        }

        const allPlatforms =
          report.campaigns
            ?.map((campaign) => campaign.ingestionCampaign?.client?.platform)
            .filter((platform) => platform != null) ?? []

        const uniquePlatforms = [
          ...new Map(allPlatforms.map((p) => [p.id, p])).values(),
        ]

        const formattedItem: FormattedItem = {
          id: report.id,
          name: report.name,
          startDate: report.startDate,
          endDate: report.endDate,
          url: report.url,
          hash: report.hash,
          platforms: uniquePlatforms,
          status: UnifiedReportStatus[statusId],
          settings: report.settings,
          objective: report.campaigns?.[0]?.objective,
          createdAt: report.createdAt,
        }

        acc.push(formattedItem)
        return acc
      },
      [] as FormattedItem[],
    )

    const outputData: ListUnifiedReportUseCaseOutput = {
      total: formattedItems.length,
      page: unifieds.page,
      itemsPerPage: unifieds.itemsPerPage,
      pages: unifieds.pages,
      items: formattedItems,
    }

    return new ListUnifiedReportUseCaseOutput(outputData)
  }
}
