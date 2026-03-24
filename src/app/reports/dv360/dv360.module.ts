import { Module } from '@nestjs/common'
import Dv360Service from './external/dv360.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { Dv360ServiceToken } from './dv360.tokens'

@Module({
  imports: [ConfigModule],
  providers: [
    ConfigService,
    Dv360Service,
    {
      provide: Dv360ServiceToken,
      useClass: Dv360Service,
    },
  ],
  exports: [Dv360ServiceToken],
})
export class Dv360Module {}
