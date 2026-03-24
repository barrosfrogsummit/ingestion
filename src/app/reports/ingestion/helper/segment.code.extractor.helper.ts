import { Logger } from '@nestjs/common'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import IngestionClientSegment from '../domain/entities/ingestion.client.segment.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'

export default class SegmentCodeExtractorHelper {
  private static readonly logger = new Logger(SegmentCodeExtractorHelper.name)
  private static readonly DEFAULT_OUTROS_SEGMENT_ID = 1

  static extractCodeFromClientName(clientName: string): string | null {
    if (!clientName || clientName.trim() === '') {
      this.logger.debug('Client name is empty, cannot extract code')
      return null
    }

    const parts = clientName.split('-').map(p => p.trim())

    if (parts.length < 2) {
      this.logger.debug(`Client name "${clientName}" has no hyphen, cannot extract code`)
      return null
    }

    const lastPart = parts[parts.length - 1]

    if (!lastPart || lastPart === '') {
      this.logger.debug(`Client name "${clientName}" has empty last part, cannot extract code`)
      return null
    }

    const code = lastPart.toUpperCase()

    this.logger.debug(`Extracted code "${code}" from client name "${clientName}"`)
    return code
  }

  static async determineSegmentForClient(
    clientName: string,
    segmentRepository: IIngestionClientSegmentRepository,
  ): Promise<IngestionClientSegment> {
    const extractedCode = this.extractCodeFromClientName(clientName)

    if (!extractedCode) {
      return await this.getDefaultSegment(segmentRepository)
    }

    const segment = await segmentRepository.findOne({
        where: { code: extractedCode },
      })

    if (segment) {
      this.logger.log(
        `Segment found for code "${extractedCode}": ${segment.name} (ID: ${segment.id})`,
      )
      return segment
    }

    this.logger.log(
      `No segment found for code "${extractedCode}", using default OUTROS`,
    )
    return await this.getDefaultSegment(segmentRepository)
  }

  private static async getDefaultSegment(
    segmentRepository: IIngestionClientSegmentRepository,
  ): Promise<IngestionClientSegment> {
    const defaultSegment = await segmentRepository.findOne({
      where: { id: this.DEFAULT_OUTROS_SEGMENT_ID },
    })

    if (!defaultSegment) {
      this.logger.error('Default segment OUTROS (id=1) not found in database')
      throw new EntityNotFoundError(IngestionClientSegment)
    }

    return defaultSegment
  }
}

