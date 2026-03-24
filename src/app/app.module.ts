import { CacheModule } from '@nestjs/cache-manager'
import { Global, Logger, Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ScheduleModule } from '@nestjs/schedule'
import { TypeOrmModule } from '@nestjs/typeorm'
import { LoggerModule } from 'nestjs-pino'
import ecsFormat from '@elastic/ecs-pino-format'
import { SqsModule } from '@ssut/nestjs-sqs'

import { AppController } from './app.controller'
import { SnsServiceToken, SsmServiceToken } from './app.tokens'
import { SnsService } from './external/sns.service'
import { SsmService } from './external/ssm.service'
import { DATABASE_CONNECTIONS } from './domain/enums/database.connections'
import {
  resolveSsmParameterPath,
  SsmParameter,
} from './config/ssm/ssm.parameter.enum'
import { ISsmService } from './domain/interfaces/external/ssm.service.interface'
import { SqsQueueName } from './config/sqs/sqs.queue.enum'
import { createEncryptedCacheStoreAdapter } from './config/cache/encrypted.cache.store'
import * as fsStore from 'cache-manager-fs-hash'

import IngestionModule from './reports/ingestion/ingestion.module'

@Global()
@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        ...ecsFormat(),
        autoLogging: true,
      },
    }),
    ScheduleModule.forRoot(),
    CacheModule.register({
      store: createEncryptedCacheStoreAdapter(fsStore),
      path: 'cache',
      ttl: 600,
      isGlobal: true,
      hash: false,
      max: 99999,
    }),

    SqsModule.registerAsync({
      inject: [ConfigService, SsmServiceToken],
      useFactory: async (
        configService: ConfigService,
        ssmService: ISsmService,
      ) => {
        const region = configService.get<string>('AWS_REGION') ?? 'us-east-1'
        const nodeEnv = (
          configService.get<string>('NODE_ENV') ?? ''
        ).toLowerCase()
        const sqsEnabled = nodeEnv !== 'local'

        const queueMap: Record<SqsQueueName, string> = {
          [SqsQueueName.INGESTION_CLIENT]: await ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.INGESTION_CLIENT_QUEUE_URL),
          ),
          [SqsQueueName.INGESTION_CAMPAIGN]: await ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.INGESTION_CAMPAIGN_QUEUE_URL),
          ),
          [SqsQueueName.INGESTION_CAMPAIGN_MONTH]:
            await ssmService.getParameter(
              resolveSsmParameterPath(
                SsmParameter.INGESTION_CAMPAIGN_MONTH_QUEUE_URL,
              ),
            ),
          [SqsQueueName.INGESTION_MONTH_DATA]: await ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.INGESTION_MONTH_DATA_QUEUE_URL),
          ),
        }

        const queues: SqsQueueName[] = [
          SqsQueueName.INGESTION_CLIENT,
          SqsQueueName.INGESTION_CAMPAIGN,
          SqsQueueName.INGESTION_CAMPAIGN_MONTH,
          SqsQueueName.INGESTION_MONTH_DATA,
        ]

        const buildItems = (names: SqsQueueName[]) =>
          names.map((name) => ({
            name,
            queueUrl: queueMap[name],
            region,
          }))

        return {
          consumers: sqsEnabled ? buildItems(queues) : [],
          producers: sqsEnabled ? buildItems(queues) : [],
        }
      },
    }),

    TypeOrmModule.forRootAsync({
      useFactory: async (ssmService: ISsmService) => {
        const host = await ssmService.getParameter(
          resolveSsmParameterPath(SsmParameter.DATABASE_HOST),
        )
        const port = await ssmService.getParameter(
          resolveSsmParameterPath(SsmParameter.DATABASE_PORT),
        )
        const username = await ssmService.getParameter(
          resolveSsmParameterPath(SsmParameter.DATABASE_USERNAME),
        )
        const password = await ssmService.getParameter(
          resolveSsmParameterPath(SsmParameter.DATABASE_PASSWORD),
        )
        const database = await ssmService.getParameter(
          resolveSsmParameterPath(SsmParameter.DATABASE_SCHEMA),
        )

        return {
          name: DATABASE_CONNECTIONS.REPORTS,
          type: 'mysql',
          host,
          port: Number.parseInt(port, 10),
          username,
          password,
          database,
          entities: [__dirname + '/../**/*.entity{.ts,.js}'],
          synchronize: false,
        }
      },
      inject: [SsmServiceToken],
    }),

    IngestionModule,
  ],

  providers: [
    Logger,
    {
      provide: SnsServiceToken,
      useClass: SnsService,
    },
    {
      provide: SsmServiceToken,
      useClass: SsmService,
    },
  ],
  exports: [SnsServiceToken, SsmServiceToken],
})
export class AppModule {}
