import { Module } from '@nestjs/common'
import {
  Dv360ClientIngestionWorkerToken,
  FindCampaignByClientIdUseCaseToken,
  FindIngestionCampaignDetailsUseCaseToken,
  FindIngestionCampaignMonthUseCaseToken,
  FindIngestionCampaignUseCaseToken,
  FindIngestionClientUseCaseToken,
  FindIngestionClientDetailsUseCaseToken,
  FindIngestionUseCaseToken,
  IngestionCampaignMonthRepositoryToken,
  IngestionClientCampaignRepositoryToken,
  IngestionClientRepositoryToken,
  MetaIngestionClientCampaignsWorkerToken,
  SyncIngestionClientCampaignsWorkerOrchestratorToken,
  IngestionCampaignMonthDataRepositoryToken,
  MetaIngestionClientCampaignMonthsWorkerToken,
  SyncIngestionClientCampaignMonthsWorkerOrchestratorToken,
  SyncIngestionClientCampaignDataWorkerOrchestratorToken,
  MetaIngestionClientCampaignDataWorkerToken,
  SyncIngestionMetaClientsWorkerOrchestratorToken,
  SyncIngestionDv360ClientsWorkerOrchestratorToken,
  CreateIngestionClientSegmentToken,
  UpdateIngestionClientSegmentToken,
  GetIngestionClientSegmentToken,
  DeleteIngestionClientSegmentToken,
  FindIngestionClientSegmentToken,
  IngestionClientSegmentRepositoryToken,
  UpdateIngestionCampaignDetailsUseCaseToken,
  GetIngestionCampaignByIdUseCaseToken,
  UpdateIngestionClientUseCaseToken,
  MetaClientIngestionWorkerToken,
  Dv360IngestionClientCampaignsWorkerToken,
  Dv360IngestionClientCampaignMonthsWorkerToken,
  Dv360IngestionClientCampaignDataWorkerToken,
} from './ingestion.token'
import IngestionClientRepository from './external/repository/ingestion.client.repository'
import FindIngestionUseCase from './usecase/find.ingestions.usecase'
import SyncIngestionClientCampaignsWorkerOrchestrator from './orchestrators/workers/sync.ingestion.client.campaigns.worker.orchestrator'
import { TypeOrmModule } from '@nestjs/typeorm'
import IngestionClient from './domain/entities/Ingestion.client.entity'
import IngestionController from './ingestion.controller'
import { PlatformModule } from '../platform/platform.module'
import { MetaModule } from '../meta/meta.module'
import IngestionClientCampaign from './domain/entities/Ingestion.client.campaign.entity'
import IngestionClientCampaignRepository from './external/repository/ingestion.client.campaign.repository'
import FindCampaignByClientIdUseCase from './usecase/find.campaign.by.client.id.usecase'
import IngestionCampaignMonthRepository from './external/repository/ingestion.campaign.month.repository'
import IngestionCampaignMonth from './domain/entities/ingestion.campaign.month.entity'
import FindIngestionCampaignUseCase from './usecase/find.ingestion.campaign.usecase'
import FindIngestionCampaignMonthUseCase from './usecase/find.ingestion.campaign.month.usecase'
import FindIngestionCampaignDetailsUseCase from './usecase/find.ingestion.campaign.details.usecase'
import FindIngestionClientDetailsUseCase from './usecase/find.ingestion.client.details.usecase'
import IngestionCampaignMonthDataRepository from './external/repository/ingestion.campaign.month.data.repository'
import IngestionCampaignMonthData from './domain/entities/ingestion.campaign.month.data.entity'
import { MetaIngestionClientCampaignsWorker } from './workers/campaign/meta.ingestion.client.campaigns.worker'
import { MetaIngestionClientCampaignMonthsWorker } from './workers/months/meta.ingestion.client.campaigns.months.worker'
import { Dv360IngestionClientCampaignMonthsWorker } from './workers/months/dv360.ingestion.client.campaigns.months.worker'
import SyncIngestionClientCampaignMonthsWorkerOrchestrator from './orchestrators/workers/sync.ingestion.client.campaign.months.worker.orchestrator'
import SyncIngestionClientCampaignDataWorkerOrchestrator from './orchestrators/workers/sync.ingestion.client.campaign.data.worker.orchestrator'
import { MetaIngestionClientCampaignDataWorker } from './workers/data/meta.ingestion.client.campaigns.data.worker'
import { Dv360IngestionClientCampaignDataWorker } from './workers/data/dv360.ingestion.client.campaigns.data.worker'
import CreateIngestionClientSegmentUseCase from './usecase/create.ingestion.client.segment.usecase'
import GetIngestionClientSegmentUseCase from './usecase/get.ingestion.client.segment.usecase'
import DeleteIngestionClientSegmentUseCase from './usecase/delete.ingestion.client.segment.usecase'
import FindIngestionClientSegmentUseCase from './usecase/find.ingestion.client.segment.usecase'
import IngestionClientSegmentRepository from './external/repository/ingestion.client.segment.repository'
import UpdateIngestionClientSegmentUseCase from './usecase/update.ingestion.client.segment.usecase'
import IngestionClientSegment from './domain/entities/ingestion.client.segment.entity'
import UpdateIngestionCampaignDetailsUseCase from './usecase/update.ingestion.campaign.details.usecase'
import GetIngestionCampaignByIdUseCase from './usecase/get.ingestion.campaign.by.id.usecase'
import UpdateIngestionClientUseCase from './usecase/update.ingestion.client.usecase'
import UnifiedReportObjective from '../unified/domain/entity/unified.report.objective.entity'
import UnifiedReportVertical from '../unified/domain/entity/unified.report.vertical.entity'
import UnifiedReportObjectiveRepository from '../unified/external/repository/unified.report.objective.repository'
import UnifiedReportVerticalRepository from '../unified/external/repository/unified.report.vertical.repository'
import {
  IngestionCampaignMonthsDispatcherToken,
  IngestionClientCampaignsDispatcherToken,
  IngestionClientsDispatcherToken,
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
  IngestionMonthDataDispatcherToken,
} from '../unified/unified.report.token'

import IngestionClientsDispatcher from './dispatcher/ingestion.clients.dispatcher'
import { MetaClientIngestionWorker } from './workers/clients/meta.client.ingestion.worker'
import { Dv360Module } from '../dv360/dv360.module'
import { Dv360ClientIngestionWorker } from './workers/clients/dv360.client.ingestion.worker'
import { Dv360IngestionClientCampaignsWorker } from './workers/campaign/dv360.ingestion.client.campaigns.worker'
import SyncIngestionMetaClientsWorkerOrchestrator from './orchestrators/workers/sync.ingestion.meta.clients.worker.orchestrator'
import SyncIngestionDv360ClientsWorkerOrchestrator from './orchestrators/workers/sync.ingestion.dv360.clients.worker.orchestrator'
import IngestionClientCampaignsDispatcher from './dispatcher/ingestion.client.campaigns.dispatcher'
import IngestionCampaignMonthsDispatcher from './dispatcher/ingestion.campaign.months.dispatcher'
import IngestionMonthDataDispatcher from './dispatcher/ingestion.month.data.dispatcher'

const INGESTION_ENTITIES = [
  IngestionClient,
  IngestionClientCampaign,
  IngestionCampaignMonth,
  IngestionCampaignMonthData,
  IngestionClientSegment,
  UnifiedReportObjective,
  UnifiedReportVertical,
]

const INGESTION_REPOSITORY_PROVIDERS = [
  {
    provide: IngestionClientRepositoryToken,
    useClass: IngestionClientRepository,
  },
  {
    provide: IngestionClientCampaignRepositoryToken,
    useClass: IngestionClientCampaignRepository,
  },
  {
    provide: IngestionCampaignMonthRepositoryToken,
    useClass: IngestionCampaignMonthRepository,
  },
  {
    provide: IngestionCampaignMonthDataRepositoryToken,
    useClass: IngestionCampaignMonthDataRepository,
  },
  {
    provide: IngestionClientSegmentRepositoryToken,
    useClass: IngestionClientSegmentRepository,
  },
  {
    provide: UnifiedReportObjectiveRepositoryToken,
    useClass: UnifiedReportObjectiveRepository,
  },
  {
    provide: UnifiedReportVerticalRepositoryToken,
    useClass: UnifiedReportVerticalRepository,
  },
]

const INGESTION_USE_CASE_PROVIDERS = [
  {
    provide: FindIngestionUseCaseToken,
    useClass: FindIngestionUseCase,
  },
  {
    provide: FindCampaignByClientIdUseCaseToken,
    useClass: FindCampaignByClientIdUseCase,
  },
  {
    provide: FindIngestionCampaignUseCaseToken,
    useClass: FindIngestionCampaignUseCase,
  },
  {
    provide: FindIngestionClientUseCaseToken,
    useClass: FindIngestionUseCase,
  },
  {
    provide: FindIngestionCampaignMonthUseCaseToken,
    useClass: FindIngestionCampaignMonthUseCase,
  },
  {
    provide: FindIngestionCampaignDetailsUseCaseToken,
    useClass: FindIngestionCampaignDetailsUseCase,
  },
  {
    provide: FindIngestionClientDetailsUseCaseToken,
    useClass: FindIngestionClientDetailsUseCase,
  },
  {
    provide: CreateIngestionClientSegmentToken,
    useClass: CreateIngestionClientSegmentUseCase,
  },
  {
    provide: UpdateIngestionClientSegmentToken,
    useClass: UpdateIngestionClientSegmentUseCase,
  },
  {
    provide: GetIngestionClientSegmentToken,
    useClass: GetIngestionClientSegmentUseCase,
  },
  {
    provide: DeleteIngestionClientSegmentToken,
    useClass: DeleteIngestionClientSegmentUseCase,
  },
  {
    provide: FindIngestionClientSegmentToken,
    useClass: FindIngestionClientSegmentUseCase,
  },
  {
    provide: UpdateIngestionCampaignDetailsUseCaseToken,
    useClass: UpdateIngestionCampaignDetailsUseCase,
  },
  {
    provide: GetIngestionCampaignByIdUseCaseToken,
    useClass: GetIngestionCampaignByIdUseCase,
  },
  {
    provide: UpdateIngestionClientUseCaseToken,
    useClass: UpdateIngestionClientUseCase,
  },
]

const INGESTION_WORKER_PROVIDERS = [
  {
    provide: MetaIngestionClientCampaignsWorkerToken,
    useClass: MetaIngestionClientCampaignsWorker,
  },
  {
    provide: MetaIngestionClientCampaignMonthsWorkerToken,
    useClass: MetaIngestionClientCampaignMonthsWorker,
  },
  {
    provide: MetaIngestionClientCampaignDataWorkerToken,
    useClass: MetaIngestionClientCampaignDataWorker,
  },
  {
    provide: MetaClientIngestionWorkerToken,
    useClass: MetaClientIngestionWorker,
  },
  {
    provide: Dv360ClientIngestionWorkerToken,
    useClass: Dv360ClientIngestionWorker,
  },
  {
    provide: Dv360IngestionClientCampaignsWorkerToken,
    useClass: Dv360IngestionClientCampaignsWorker,
  },
  {
    provide: Dv360IngestionClientCampaignMonthsWorkerToken,
    useClass: Dv360IngestionClientCampaignMonthsWorker,
  },
  {
    provide: Dv360IngestionClientCampaignDataWorkerToken,
    useClass: Dv360IngestionClientCampaignDataWorker,
  },
]

const INGESTION_ORCHESTRATOR_PROVIDERS = [
  {
    provide: SyncIngestionClientCampaignsWorkerOrchestratorToken,
    useClass: SyncIngestionClientCampaignsWorkerOrchestrator,
  },
  {
    provide: SyncIngestionClientCampaignMonthsWorkerOrchestratorToken,
    useClass: SyncIngestionClientCampaignMonthsWorkerOrchestrator,
  },
  {
    provide: SyncIngestionClientCampaignDataWorkerOrchestratorToken,
    useClass: SyncIngestionClientCampaignDataWorkerOrchestrator,
  },
  {
    provide: SyncIngestionMetaClientsWorkerOrchestratorToken,
    useClass: SyncIngestionMetaClientsWorkerOrchestrator,
  },
  {
    provide: SyncIngestionDv360ClientsWorkerOrchestratorToken,
    useClass: SyncIngestionDv360ClientsWorkerOrchestrator,
  },
]

const INGESTION_DISPATCHER_PROVIDERS = [
  {
    provide: IngestionClientsDispatcherToken,
    useClass: IngestionClientsDispatcher,
  },
  {
    provide: IngestionClientCampaignsDispatcherToken,
    useClass: IngestionClientCampaignsDispatcher,
  },
  {
    provide: IngestionCampaignMonthsDispatcherToken,
    useClass: IngestionCampaignMonthsDispatcher,
  },
  {
    provide: IngestionMonthDataDispatcherToken,
    useClass: IngestionMonthDataDispatcher,
  },
]

@Module({
  imports: [
    TypeOrmModule.forFeature(INGESTION_ENTITIES),
    PlatformModule,
    MetaModule,
    Dv360Module,
  ],
  controllers: [IngestionController],
  providers: [
    ...INGESTION_REPOSITORY_PROVIDERS,
    ...INGESTION_USE_CASE_PROVIDERS,
    ...INGESTION_WORKER_PROVIDERS,
    ...INGESTION_ORCHESTRATOR_PROVIDERS,
    ...INGESTION_DISPATCHER_PROVIDERS,
  ],
  exports: [
    IngestionClientRepositoryToken,
    IngestionClientCampaignRepositoryToken,
    IngestionCampaignMonthDataRepositoryToken,
  ],
})
export default class IngestionModule {}
