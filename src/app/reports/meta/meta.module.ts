import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import {
  ConversionEventRepositoryToken,
  MetaGatewayToken,
  MetaServiceToken,
} from './meta.tokens'
import MetaService from './external/meta.service'
import { ConversionEventRepository } from 'src/external/repositories/conversion.event.repository'
import { TokenRepository } from 'src/external/repositories/token.repository'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ConversionEvent } from 'src/domain/entities/conversion.event.entity'
import { Token } from 'src/domain/entities/token.entity'
import MetaAuthService from './external/meta-auth.service'
import MetaGateway from './external/gateway/meta.gateway'
import { TokenRepositoryToken } from '../settings/settings.tokens'

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([ConversionEvent, Token]),
  ],
  providers: [
    {
      provide: MetaServiceToken,
      useClass: MetaService,
    },
    {
      provide: ConversionEventRepositoryToken,
      useClass: ConversionEventRepository,
    },
    {
      provide: TokenRepositoryToken,
      useClass: TokenRepository,
    },
    {
      provide: MetaGatewayToken,
      useClass: MetaGateway,
    },
    MetaAuthService,
    MetaGateway,
  ],
  exports: [MetaServiceToken, ConversionEventRepositoryToken],
})
export class MetaModule {}
