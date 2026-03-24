import { Logger } from '@nestjs/common'
import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import { Platform } from 'src/domain/entities/platform.entity'

export default abstract class BaseIngestionClientsWorker {
  protected readonly logger: Logger

  constructor() {
    this.logger = new Logger(this.constructor.name)
  }

  abstract syncClients(): Promise<void>
  abstract processClient(advertiser: Advertiser, platform: Platform): Promise<void>
}

