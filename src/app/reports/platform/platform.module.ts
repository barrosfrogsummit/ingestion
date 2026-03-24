import { Logger, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { PlatformRepositoryToken } from './platform.tokens'
import { PlatformRepository } from 'src/external/repositories/platform.repository'
import { Platform } from 'src/domain/entities/platform.entity'

@Module({
  exports: [PlatformRepositoryToken],
  imports: [TypeOrmModule.forFeature([Platform])],
  providers: [
    Logger,
    {
      provide: PlatformRepositoryToken,
      useClass: PlatformRepository,
    },
  ],
})
export class PlatformModule {}
