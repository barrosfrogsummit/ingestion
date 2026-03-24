import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  UnprocessableEntityException,
} from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import {
  FindCampaignByClientIdUseCaseToken,
  FindIngestionCampaignDetailsUseCaseToken,
  FindIngestionCampaignMonthUseCaseToken,
  FindIngestionCampaignUseCaseToken,
  FindIngestionClientUseCaseToken,
  FindIngestionClientDetailsUseCaseToken,
  FindIngestionUseCaseToken,
  GetIngestionClientSegmentToken,
  FindIngestionClientSegmentToken,
  CreateIngestionClientSegmentToken,
  DeleteIngestionClientSegmentToken,
  UpdateIngestionClientSegmentToken,
  UpdateIngestionCampaignDetailsUseCaseToken,
  GetIngestionCampaignByIdUseCaseToken,
  UpdateIngestionClientUseCaseToken,
  SyncIngestionClientCampaignMonthsWorkerOrchestratorToken,
} from './ingestion.token'
import SyncIngestionClientCampaignMonthsWorkerOrchestrator from './orchestrators/workers/sync.ingestion.client.campaign.months.worker.orchestrator'

import FindIngestionUseCaseInput from './usecase/dto/input/find.ingestion.usecase.input'
import FindIngestionUseCaseOutput from './usecase/dto/output/find.ingestion.usecase.output'
import FindIngestionUseCaseInputDto from './external/dto/find.ingestion.usecase.input.dto'
import FindCampaignByClientIdUseCaseInput from './usecase/dto/input/find.campaign.by.client.id.usecase.input'
import FindCampaignByClientIdUseCaseOutput from './usecase/dto/output/find.campaign.by.client.id.usecase.input'
import FindIngestionCampaignUseCaseInput from './usecase/dto/input/find.ingestion.campaign.usecase.input'
import FindIngestionCampaignUseCaseOutput from './usecase/dto/output/find.ingestion.campaign.usecase.output'
import FindIngestionCampaignUseCaseInputDto from './external/dto/find.ingestion.campaign.input.dto'
import FindIngestionClientInputDto from './external/dto/find.ingestions.client.input.dto'
import FindIngestionClientUsecaseOutput from './usecase/dto/output/find.ingestion.client.usecase.output'
import FindIngestionClientUseCaseInput from './usecase/dto/input/findingestion.client.usecase.input'
import FindIngestionCampaignMonthUseCaseInput from './usecase/dto/input/find.ingestion.campaign.month.usecase.input'
import FindIngestionCampaignMonthUseCaseOutput from './usecase/dto/output/find.ingestion.campaign.month.usecase.output'
import FindIngestionCampaignMonthUseCaseInputDto from './external/dto/find.ingestion.campaign.month.input.dto'
import FindIngestionCampaignDetailsUseCaseInput from './usecase/dto/input/find.ingestion.campaign.details.usecase.input'
import FindIngestionCampaignDetailsUseCaseOutput from './usecase/dto/output/find.ingestion.campaign.details.usecase.output'
import FindIngestionClientDetailsUseCaseInput from './usecase/dto/input/find.ingestion.client.details.usecase.input'
import FindIngestionClientDetailsUseCaseOutput from './usecase/dto/output/find.ingestion.client.details.usecase.output'
import GetIngestionClientSegmentUseCaseInput from './usecase/dto/input/get.ingestion.client.segment.usecase.input'
import { GetIngestionClientSegmentUseCaseOutput } from './usecase/dto/output/get.ingestion.client.segment.usecase.output'
import FindIngestionClientSegmentUseCaseInput from './usecase/dto/input/find.ingestion.client.segment.usecase.input'
import { FindIngestionClientSegmentUseCaseOutput } from './usecase/dto/output/find.ingestion.client.segment.usecase.output'
import { CreateIngestionClientSegmentUseCaseInput } from './usecase/dto/input/create.ingestion.client.segment.usecase.input'
import { CreateIngestionClientSegmentUseCaseOutput } from './usecase/dto/output/create.ingestion.client.segment.usecase.output'
import DeleteIngestionClientSegmentUseCaseInput from './usecase/dto/input/delete.ingestion.client.segment.usecase.input'
import { DeleteIngestionClientSegmentUseCaseOutput } from './usecase/dto/output/delete.ingestion.client.segment.usecase.output'
import UpdateIngestionClientSegmentUseCaseInput from './usecase/dto/input/update.ingestion.client.segment.usecase.input'
import { UpdateIngestionClientSegmentUseCaseOutput } from './usecase/dto/output/update.ingestion.client.segment.usecase.output'
import FindIngestionClientSegmentUseCaseInputDto from './external/dto/find.ingestion.client.segmet.usecase.dto'
import { CreateIngestionClientSegmentUseCaseDto } from './external/dto/create.ingestion.client.segment.usecase.dto'
import { UpdateIngestionClientSegmentUseCaseDto } from './external/dto/update.ingestion.client.segment.usecase.dto'
import UpdateIngestionCampaignDto from './external/dto/update.ingestion.campaign.dto'
import UpdateIngestionCampaignDetailsUseCaseInput from './usecase/dto/input/update.ingestion.campaign.details.usecase.input'
import UpdateIngestionClientDto from './external/dto/update.ingestion.client.dto'
import UpdateIngestionClientUseCaseInput from './usecase/dto/input/update.ingestion.client.usecase.input'
import UpdateIngestionClientUseCaseOutput from './usecase/dto/output/update.ingestion.client.usecase.output'

@Controller('reports/ingestion')
export default class IngestionController {
  constructor(
    @Inject(FindIngestionUseCaseToken)
    private readonly findIngestionUseCase: IUseCase<
      FindIngestionUseCaseInput,
      FindIngestionUseCaseOutput
    >,
    @Inject(FindCampaignByClientIdUseCaseToken)
    private readonly findCampaignByClientIdUseCase: IUseCase<
      FindCampaignByClientIdUseCaseInput,
      FindCampaignByClientIdUseCaseOutput
    >,
    @Inject(FindIngestionCampaignUseCaseToken)
    private readonly findIngestionCampaignUseCase: IUseCase<
      FindIngestionCampaignUseCaseInput,
      FindIngestionCampaignUseCaseOutput
    >,

    @Inject(FindIngestionClientUseCaseToken)
    private readonly findIngestionClientUseCase: IUseCase<
      FindIngestionClientUseCaseInput,
      FindIngestionClientUsecaseOutput
    >,
    @Inject(FindIngestionCampaignMonthUseCaseToken)
    private readonly findIngestionCampaignMonthUseCase: IUseCase<
      FindIngestionCampaignMonthUseCaseInput,
      FindIngestionCampaignMonthUseCaseOutput
    >,
    @Inject(FindIngestionCampaignDetailsUseCaseToken)
    private readonly findIngestionCampaignDetailsUseCase: IUseCase<
      FindIngestionCampaignDetailsUseCaseInput,
      FindIngestionCampaignDetailsUseCaseOutput
    >,
    @Inject(FindIngestionClientDetailsUseCaseToken)
    private readonly findIngestionClientDetailsUseCase: IUseCase<
      FindIngestionClientDetailsUseCaseInput,
      FindIngestionClientDetailsUseCaseOutput
    >,
    @Inject(GetIngestionClientSegmentToken)
    private readonly getIngestionClientSegmentUseCase: IUseCase<
      GetIngestionClientSegmentUseCaseInput,
      GetIngestionClientSegmentUseCaseOutput
    >,
    @Inject(FindIngestionClientSegmentToken)
    private readonly findIngestionClientSegmentUseCase: IUseCase<
      FindIngestionClientSegmentUseCaseInput,
      FindIngestionClientSegmentUseCaseOutput
    >,
    @Inject(CreateIngestionClientSegmentToken)
    private readonly createIngestionClientSegmentUseCase: IUseCase<
      CreateIngestionClientSegmentUseCaseInput,
      CreateIngestionClientSegmentUseCaseOutput
    >,
    @Inject(DeleteIngestionClientSegmentToken)
    private readonly deleteIngestionClientSegmentUseCase: IUseCase<
      DeleteIngestionClientSegmentUseCaseInput,
      DeleteIngestionClientSegmentUseCaseOutput
    >,
    @Inject(UpdateIngestionClientSegmentToken)
    private readonly updateIngestionClientSegmentUseCase: IUseCase<
      UpdateIngestionClientSegmentUseCaseInput,
      UpdateIngestionClientSegmentUseCaseOutput
    >,
    @Inject(UpdateIngestionCampaignDetailsUseCaseToken)
    private readonly updateIngestionCampaignDetailsUseCase: IUseCase<
      UpdateIngestionCampaignDetailsUseCaseInput,
      FindIngestionCampaignDetailsUseCaseOutput
    >,
    @Inject(GetIngestionCampaignByIdUseCaseToken)
    private readonly getIngestionCampaignByIdUseCase: IUseCase<
      UpdateIngestionCampaignDetailsUseCaseInput,
      FindIngestionCampaignDetailsUseCaseOutput
    >,
    @Inject(UpdateIngestionClientUseCaseToken)
    private readonly updateIngestionClientUseCase: IUseCase<
      UpdateIngestionClientUseCaseInput,
      UpdateIngestionClientUseCaseOutput
    >,
    @Inject(SyncIngestionClientCampaignMonthsWorkerOrchestratorToken)
    private readonly syncCampaignMonthsOrchestrator: SyncIngestionClientCampaignMonthsWorkerOrchestrator,
  ) {}

  private readonly logger = new Logger(IngestionController.name)

  @Get()
  async findIngestion(
    @Query() input: FindIngestionUseCaseInputDto,
  ): Promise<FindIngestionUseCaseOutput> {
    this.logger.log('GET /reports/ingestion called with body:', input)

    try {
      const useCaseInput = new FindIngestionUseCaseInput({ ...input })
      return await this.findIngestionUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding ingestion: ${e.message}`, e.stack)
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Get('/client')
  async findIngestionClients(
    @Query() input: FindIngestionUseCaseInputDto,
  ): Promise<FindIngestionUseCaseOutput> {
    this.logger.log('GET /reports/ingestion/client called with query:', input)

    try {
      const useCaseInput = new FindIngestionUseCaseInput({ ...input })
      return await this.findIngestionUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error finding ingestion clients: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Get('/client/segment')
  async findIngestionClientsSegment(
    @Query() input: FindIngestionClientSegmentUseCaseInputDto,
  ): Promise<FindIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/segment called with query:',
      input,
    )

    try {
      const useCaseInput = new FindIngestionClientSegmentUseCaseInput({
        page: input.page,
        itemsPerPage: input.itemsPerPage,
        sort: input.sort,
        filters: {
          name: input.name,
          code: input.code,
        },
      })
      return await this.findIngestionClientSegmentUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error finding ingestion clients: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  // Endpoint 1: dados do cliente (sem campanhas)
  @Get('/client/:clientId')
  async getIngestionClient(
    @Param('clientId') clientId: number,
  ): Promise<FindIngestionClientDetailsUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:clientId called with params:',
      { clientId },
    )

    try {
      const useCaseInput = new FindIngestionClientDetailsUseCaseInput({ clientId })
      return await this.findIngestionClientDetailsUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding client: ${e.message}`, e.stack)
      if (e.name === 'EntityNotFoundError') {
        throw new NotFoundException(e.message)
      }
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  // Mantido por compatibilidade: cliente + campanhas (sem paginação)
  @Get('/client/:clientId/campaigns')
  async getIngestionClientCampaigns(
    @Param('clientId') clientId: number,
  ): Promise<FindCampaignByClientIdUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:clientId/campaigns called with params:',
      { clientId },
    )

    try {
      const useCaseInput = new FindCampaignByClientIdUseCaseInput(clientId)
      return await this.findCampaignByClientIdUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error finding campaigns by clientId: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Get('/client/:clientId/details')
  async findIngestionClientDetails(
    @Param('clientId') clientId: number,
  ): Promise<FindIngestionClientDetailsUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:clientId/details called with params:',
      { clientId },
    )

    try {
      const useCaseInput = new FindIngestionClientDetailsUseCaseInput({
        clientId,
      })
      return await this.findIngestionClientDetailsUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding client details: ${e.message}`, e.stack)
      if (e.name === 'EntityNotFoundError') {
        throw new NotFoundException(e.message)
      }
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Put('/client/:clientId')
  async updateIngestionClient(
    @Param('clientId') clientId: number,
    @Body() input: UpdateIngestionClientDto,
  ): Promise<UpdateIngestionClientUseCaseOutput> {
    this.logger.log(
      `PUT /reports/ingestion/client/:clientId called with clientId: ${clientId}`,
      'and body:',
      input,
    )

    try {
      const useCaseInput = new UpdateIngestionClientUseCaseInput({
        clientId,
        segmentId: input.segmentId,
      })
      return await this.updateIngestionClientUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error updating client: ${e.message}`, e.stack)
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Get('/client/:id/campaigns/list')
  async findCampaingsList(
    @Param('id') id: number,
    @Query() input: FindIngestionCampaignUseCaseInputDto,
  ): Promise<FindIngestionCampaignUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:id/campaigns/list called with body:',
      id,
    )

    try {
      const useCaseInput = new FindIngestionCampaignUseCaseInput(input, id)
      return await this.findIngestionCampaignUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding campaing by id: ${e.message}`, e.stack)
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Get('/client')
  async findIngestionClient(
    @Query() input: FindIngestionClientInputDto,
  ): Promise<FindIngestionClientUsecaseOutput> {
    this.logger.log('GET /reports/ingestion')

    try {
      const useCaseInput = new FindIngestionClientUseCaseInput(input)
      return await this.findIngestionClientUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding: ${e.message}`, e.stack)
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Get('/client/:clientId/campaigns/:campaignId')
  async findIngestionCampaignDetails(
    @Param('clientId') clientId: number,
    @Param('campaignId') campaignId: string,
  ): Promise<FindIngestionCampaignDetailsUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:clientId/campaigns/:campaignId called with params:',
      { clientId, campaignId },
    )

    try {
      const useCaseInput = new FindIngestionCampaignDetailsUseCaseInput({
        clientId,
        campaignId,
      })
      return await this.findIngestionCampaignDetailsUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding campaign details: ${e.message}`, e.stack)
      if (
        e.name === 'CampaiongWithIdNotFoundForClientError' ||
        e.name === 'EntityNotFoundError'
      ) {
        throw new NotFoundException(e.message)
      }
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Get('/campaigns/:campaignId')
  async getIngestionCampaign(
    @Param('campaignId') campaignId: string,
  ): Promise<FindIngestionCampaignDetailsUseCaseOutput> {
    this.logger.log(
      `GET /reports/ingestion/campaigns/:campaignId called with campaignId: ${campaignId}`,
    )

    try {
      const useCaseInput = new UpdateIngestionCampaignDetailsUseCaseInput({
        campaignId,
      })
      return await this.getIngestionCampaignByIdUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error getting campaign: ${e.message}`, e.stack)

      if (e.message && e.message.includes('not found')) {
        throw new UnprocessableEntityException(e.message)
      }

      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Put('/campaigns/:campaignId')
  async updateIngestionCampaign(
    @Param('campaignId') campaignId: string,
    @Body() input: UpdateIngestionCampaignDto,
  ): Promise<FindIngestionCampaignDetailsUseCaseOutput> {
    this.logger.log(
      `PUT /reports/ingestion/campaigns/:campaignId called with campaignId: ${campaignId}`,
      'and body:',
      input,
    )

    try {
      const useCaseInput = new UpdateIngestionCampaignDetailsUseCaseInput({
        campaignId,
        objectiveId: input.objectiveId,
        verticalId: input.verticalId,
        mediaPercentage: input.mediaPercentage,
      })
      return await this.updateIngestionCampaignDetailsUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error updating campaign: ${e.message}`, e.stack)

      if (
        e.message &&
        (e.message.includes('not found') ||
          e.message.includes('Invalid media_percentage') ||
          e.message.includes('must be between'))
      ) {
        throw new UnprocessableEntityException(e.message)
      }

      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Get('/client/:clientId/campaigns/:campaignId/months')
  async findIngestionCampaignMonth(
    @Param('clientId') clientId: number,
    @Param('campaignId') campaignId: number,
    @Query() input: FindIngestionCampaignMonthUseCaseInputDto,
  ): Promise<FindIngestionCampaignMonthUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/:clientId/campaigns/:campaignId/months called with body:',
      clientId,
      campaignId,
    )

    try {
      const useCaseInput = new FindIngestionCampaignMonthUseCaseInput({
        clientId,
        campaignId,
        page: input.page,
        itemsPerPage: input.itemsPerPage,
        sort: input.sort,
      })
      return await this.findIngestionCampaignMonthUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error finding campaign months: ${e.message}`, e.stack)
      if (
        e.name === 'CampaiongWithIdNotFoundForClientError' ||
        e.name === 'EntityNotFoundError'
      ) {
        throw new NotFoundException(e.message)
      }
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Post('/client/segment')
  async createIngestionClientsSegment(
    @Body() input: CreateIngestionClientSegmentUseCaseDto,
  ): Promise<CreateIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'POST /reports/ingestion/client/segment called with query:',
      input,
    )

    try {
      const useCaseInput = new CreateIngestionClientSegmentUseCaseInput(input)
      return await this.createIngestionClientSegmentUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error Createing ingestion clients: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Get('/client/segment/:id')
  async getIngestionClientsSegment(
    @Param('id') id: number,
  ): Promise<GetIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'GET /reports/ingestion/client/segment/:id called with query:',
      id,
    )

    try {
      const useCaseInput = new GetIngestionClientSegmentUseCaseInput({ id })
      return await this.getIngestionClientSegmentUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(`Error Geting ingestion clients: ${e.message}`, e.stack)
      throw new BadRequestException(JSON.parse(e.message))
    }
  }

  @Delete('/client/segment/:id')
  async deleteIngestionClientsSegment(
    @Param('id') id: number,
  ): Promise<DeleteIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'DELETE /reports/ingestion/client/segment/:id called with query:',
      id,
    )

    try {
      const useCaseInput = new DeleteIngestionClientSegmentUseCaseInput({ id })
      return await this.deleteIngestionClientSegmentUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error Deleting ingestion clients: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  @Put('/client/segment/:id')
  async UpdateIngestionClientsSegment(
    @Param('id') id: number,
    @Body() input: UpdateIngestionClientSegmentUseCaseDto,
  ): Promise<UpdateIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'PUT /reports/ingestion/client/segment/:id called with query:',
      id,
    )

    try {
      const useCaseInput = new UpdateIngestionClientSegmentUseCaseInput({
        id,
        ...input,
      })
      return await this.updateIngestionClientSegmentUseCase.run(useCaseInput)
    } catch (e) {
      this.logger.error(
        `Error Updating ingestion clients: ${e.message}`,
        e.stack,
      )
      throw new BadRequestException(JSON.parse(e.message))
    }
  }
  //Rota para iniciar a sincronização dos meses de campanhas de um cliente específico
  // @Post('/client/:id/sync-campaigns')
  // async syncCampaignMonths(
  //   @Param('id') clientId: number,
  // ): Promise<{ message: string; clientId: number }> {
  //   this.logger.log(
  //     `POST /reports/ingestion/client/${clientId}/sync-campaigns called`,
  //   )

  //   try {
  //     await this.syncCampaignMonthsOrchestrator.processClient(clientId)
  //     return {
  //       message: `Campaign months synchronization started for client ${clientId}`,
  //       clientId,
  //     }
  //   } catch (e) {
  //     this.logger.error(
  //       `Error syncing campaign months for client ${clientId}: ${e.message}`,
  //       e.stack,
  //     )
  //     throw new BadRequestException(
  //       `Failed to sync campaign months: ${e.message}`,
  //     )
  //   }
  // }
}
