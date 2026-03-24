import { forwardRef, Module } from '@nestjs/common'
import IngestionModule from '../ingestion/ingestion.module'
import {
  CreateUnifiedReportUseCaseToken,
  DeleteUnifiedReportUseCaseToken,
  FindIngestionClientByPlatformIdUseCaseToken,
  FindUnifiedDefaultSettingUseCaseToken,
  FindUnifiedReportBySlugAndHashUseCaseToken,
  FindUnifiedReportPlatformUseCaseToken,
  GetUnifiedReportUseCaseToken,
  ListUnifiedReportUseCaseToken,
  UnifiedReportCampaignRepositoryToken,
  UnifiedReportDefaultSettingRepositoryToken,
  UnifiedReportRepositoryToken,
  UnifiedReportSettingRepositoryToken,
  UpdateUnifiedReportDefaultSettingsUseCaseToken,
  UpdateUnifiedReportUseCaseToken,
  UnifiedReportObjectiveRepositoryToken,
  CreateUnifiedReportObjectiveUseCaseToken,
  FindUnifiedReportObjectiveUseCaseToken,
  GetUnifiedReportObjectiveUseCaseToken,
  UpdateUnifiedReportObjectiveUseCaseToken,
  DeleteUnifiedReportObjectiveUseCaseToken,
  UnifiedReportVerticalRepositoryToken,
  CreateUnifiedReportVerticalUseCaseToken,
  FindUnifiedReportVerticalUseCaseToken,
  GetUnifiedReportVerticalUseCaseToken,
  UpdateUnifiedReportVerticalUseCaseToken,
  DeleteUnifiedReportVerticalUseCaseToken,
} from './unified.report.token'
import FindUnifiedReportPlatformUseCase from './usecase/find.unified.report.platform.usecase'
import UnifiedReportRepository from './external/repository/unified.report.repository'
import { TypeOrmModule } from '@nestjs/typeorm'
import UnifiedReport from './domain/entity/unified.report.entity'
import UnifiedReportCampaign from './domain/entity/unified.report.campaign.entity'
import DeleteUnifiedReportUseCase from './usecase/delete.unified.report.usecase'
import CreateUnifiedReportUseCase from './usecase/create.unified.report.usecase'
import UnifiedReportCampaignRepository from './external/repository/unified.report.campaign.repository'
import FindIngestionClientByPlatformIdUseCase from './usecase/find.ingestion.client.usecase'
import GetUnifiedReportUseCase from './usecase/get.unified.report.usecase'
import UpdateUnifiedReportUseCase from './usecase/update.unified.report.usecase'
import ListUnifiedREportUsecase from './usecase/list.unified.report.usecase'
import FindUnifiedReportBySlugAndHashUseCase from './usecase/find.unified.report.by.slug.and.hash.usecase'
import UnifiedReportSettingRepository from './external/repository/unified.report.setting.repository'
import UnifiedReportDefaultSettingRepository from './external/repository/unified.report.default.setting.repository'
import UnifiedReportSetting from './domain/entity/unified.report.setting.entity'
import UnifiedReportDefaultSetting from './domain/entity/unified.report.default.setting.entity'
import FindUnifiedDefaultSettingUseCase from './usecase/find.default.settings.usecase'
import UpdateUnifiedReportDefaultSettingsUseCase from './usecase/update.unified.report.default.settings.usecase'
import UnifiedReportObjective from './domain/entity/unified.report.objective.entity'
import UnifiedReportObjectiveRepository from './external/repository/unified.report.objective.repository'
import CreateUnifiedReportObjectiveUseCase from './usecase/create.unified.report.objective.usecase'
import FindUnifiedReportObjectiveUseCase from './usecase/find.unified.report.objective.usecase'
import GetUnifiedReportObjectiveUseCase from './usecase/get.unified.report.objective.usecase'
import UpdateUnifiedReportObjectiveUseCase from './usecase/update.unified.report.objective.usecase'
import DeleteUnifiedReportObjectiveUseCase from './usecase/delete.unified.report.objective.usecase'
import UnifiedReportVertical from './domain/entity/unified.report.vertical.entity'
import UnifiedReportVerticalRepository from './external/repository/unified.report.vertical.repository'
import CreateUnifiedReportVerticalUseCase from './usecase/create.unified.report.vertical.usecase'
import FindUnifiedReportVerticalUseCase from './usecase/find.unified.report.vertical.usecase'
import GetUnifiedReportVerticalUseCase from './usecase/get.unified.report.vertical.usecase'
import UpdateUnifiedReportVerticalUseCase from './usecase/update.unified.report.vertical.usecase'
import DeleteUnifiedReportVerticalUseCase from './usecase/delete.unified.report.vertical.usecase'
import { MetaModule } from '../meta/meta.module'

@Module({
  imports: [
    forwardRef(() => MetaModule),
    TypeOrmModule.forFeature([
      UnifiedReport,
      UnifiedReportCampaign,
      UnifiedReportSetting,
      UnifiedReportDefaultSetting,
      UnifiedReportObjective,
      UnifiedReportVertical,
    ]),
    IngestionModule,
  ],
  controllers: [],
  providers: [
    {
      provide: CreateUnifiedReportUseCaseToken,
      useClass: CreateUnifiedReportUseCase,
    },
    {
      provide: FindUnifiedReportPlatformUseCaseToken,
      useClass: FindUnifiedReportPlatformUseCase,
    },
    {
      provide: UnifiedReportRepositoryToken,
      useClass: UnifiedReportRepository,
    },
    {
      provide: UnifiedReportCampaignRepositoryToken,
      useClass: UnifiedReportCampaignRepository,
    },
    {
      provide: DeleteUnifiedReportUseCaseToken,
      useClass: DeleteUnifiedReportUseCase,
    },
    {
      provide: GetUnifiedReportUseCaseToken,
      useClass: GetUnifiedReportUseCase,
    },
    {
      provide: ListUnifiedReportUseCaseToken,
      useClass: ListUnifiedREportUsecase,
    },
    {
      provide: UpdateUnifiedReportUseCaseToken,
      useClass: UpdateUnifiedReportUseCase,
    },
    {
      provide: FindIngestionClientByPlatformIdUseCaseToken,
      useClass: FindIngestionClientByPlatformIdUseCase,
    },
    {
      provide: FindUnifiedReportBySlugAndHashUseCaseToken,
      useClass: FindUnifiedReportBySlugAndHashUseCase,
    },
    {
      provide: UnifiedReportSettingRepositoryToken,
      useClass: UnifiedReportSettingRepository,
    },
    {
      provide: UnifiedReportDefaultSettingRepositoryToken,
      useClass: UnifiedReportDefaultSettingRepository,
    },
    {
      provide: FindUnifiedDefaultSettingUseCaseToken,
      useClass: FindUnifiedDefaultSettingUseCase,
    },
    {
      provide: UpdateUnifiedReportDefaultSettingsUseCaseToken,
      useClass: UpdateUnifiedReportDefaultSettingsUseCase,
    },
    {
      provide: UnifiedReportObjectiveRepositoryToken,
      useClass: UnifiedReportObjectiveRepository,
    },
    {
      provide: CreateUnifiedReportObjectiveUseCaseToken,
      useClass: CreateUnifiedReportObjectiveUseCase,
    },
    {
      provide: FindUnifiedReportObjectiveUseCaseToken,
      useClass: FindUnifiedReportObjectiveUseCase,
    },
    {
      provide: GetUnifiedReportObjectiveUseCaseToken,
      useClass: GetUnifiedReportObjectiveUseCase,
    },
    {
      provide: UpdateUnifiedReportObjectiveUseCaseToken,
      useClass: UpdateUnifiedReportObjectiveUseCase,
    },
    {
      provide: DeleteUnifiedReportObjectiveUseCaseToken,
      useClass: DeleteUnifiedReportObjectiveUseCase,
    },
    {
      provide: UnifiedReportVerticalRepositoryToken,
      useClass: UnifiedReportVerticalRepository,
    },
    {
      provide: CreateUnifiedReportVerticalUseCaseToken,
      useClass: CreateUnifiedReportVerticalUseCase,
    },
    {
      provide: FindUnifiedReportVerticalUseCaseToken,
      useClass: FindUnifiedReportVerticalUseCase,
    },
    {
      provide: GetUnifiedReportVerticalUseCaseToken,
      useClass: GetUnifiedReportVerticalUseCase,
    },
    {
      provide: UpdateUnifiedReportVerticalUseCaseToken,
      useClass: UpdateUnifiedReportVerticalUseCase,
    },
    {
      provide: DeleteUnifiedReportVerticalUseCaseToken,
      useClass: DeleteUnifiedReportVerticalUseCase,
    },
  ],
})
export default class UnifiedReportModule {}
