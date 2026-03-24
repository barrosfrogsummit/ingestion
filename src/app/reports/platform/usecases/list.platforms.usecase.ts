import IUseCase from 'src/domain/interfaces/usecase/IUseCase';
import ListPlatformUseCaseInput from '../dtos/list.platforms.usecase.input';
import ListPlatformUseCaseOutput from '../dtos/list.platforms.usecase.output';
import { IPlatformRepository } from '../domain/interfaces/repositories/platform.repository.interface';
import { Inject, Logger } from '@nestjs/common';
import { PlatformRepositoryToken } from '../platform.tokens';

export default class ListPlatformsUseCase
  implements IUseCase<ListPlatformUseCaseInput, ListPlatformUseCaseOutput>
{
  private readonly logger = new Logger(ListPlatformsUseCase.name);

  constructor(
    @Inject(PlatformRepositoryToken)
    private readonly platformRepository: IPlatformRepository,
  ) {}

  async run(
    input: ListPlatformUseCaseInput,
  ): Promise<ListPlatformUseCaseOutput> {
    this.logger.log('Starting ListPlatformsUseCase');
    this.logger.log(input);
    const allPlatforms = await this.platformRepository.getAll();
    return new ListPlatformUseCaseOutput({
      platforms: allPlatforms,
    });
  }
}
