import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import FindUnifiedReportPlatformUseCaseInput from './dto/input/find.unified.report.platform.usecase.input'
import FindUnifiedReportPlatformUseCaseOutput from './dto/output/find.unified.report.platform.usecase.output'
import { IngestionClientRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.repository.interface'
import { Platform } from 'src/domain/entities/platform.entity'

@Injectable()
export default class FindUnifiedReportPlatformUseCase
  implements
    IUseCase<FindUnifiedReportPlatformUseCaseInput, FindUnifiedReportPlatformUseCaseOutput>
{
  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
  ) {}
  private readonly logger = new Logger(FindUnifiedReportPlatformUseCase.name)
  async run(
    _input: FindUnifiedReportPlatformUseCaseInput,
  ): Promise<FindUnifiedReportPlatformUseCaseOutput> {
    this.logger.log('Starting FindUnifiedReportPlatformUseCase')

    const platforms = (
      await this.ingestionClientRepository.find({ relations: ['campaigns'] })
    )
      .filter((client) => client.campaigns?.length > 0)
      .map((client) => client.platform)

    const uniquePlatformsMap = new Map(
      platforms.map((platform) => [platform.id, platform]),
    )

    const uniquePlatformsArray: Platform[] = Array.from(
      uniquePlatformsMap.values(),
    )
    this.logger.log(
      'finished FindUnifiedReportPlatformUseCase found:',
      platforms.length,
    )
    return new FindUnifiedReportPlatformUseCaseOutput(...uniquePlatformsArray)
  }
}
