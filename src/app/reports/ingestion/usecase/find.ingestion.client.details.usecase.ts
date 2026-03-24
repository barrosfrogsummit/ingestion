import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import {
    IngestionClientRepositoryToken,
    IngestionClientSegmentRepositoryToken,
} from '../ingestion.token'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import FindIngestionClientDetailsUseCaseInput from './dto/input/find.ingestion.client.details.usecase.input'
import FindIngestionClientDetailsUseCaseOutput from './dto/output/find.ingestion.client.details.usecase.output'
import { EntityNotFoundError } from 'typeorm'
import IngestionClient from '../domain/entities/Ingestion.client.entity'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'

@Injectable()
export default class FindIngestionClientDetailsUseCase
    implements
    IUseCase<
        FindIngestionClientDetailsUseCaseInput,
        FindIngestionClientDetailsUseCaseOutput
    > {
    private readonly logger = new Logger(FindIngestionClientDetailsUseCase.name)

    private readonly DEFAULT_OUTROS_SEGMENT_ID = 1

    constructor(
        @Inject(IngestionClientRepositoryToken)
        private readonly ingestionClientRepository: IIngestionClientRepository,
        @Inject(IngestionClientSegmentRepositoryToken)
        private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
    ) { }

    async run(
        input: FindIngestionClientDetailsUseCaseInput,
    ): Promise<FindIngestionClientDetailsUseCaseOutput> {
        this.logger.log(
            'Running FindIngestionClientDetailsUseCase with input: ' +
            JSON.stringify(input),
        )
        const ingestionClient = await this.ingestionClientRepository.findOne({
            where: { id: input.clientId },
            relations: ['platform', 'segment'],
        })

        if (!ingestionClient) {
            this.logger.warn(`Ingestion client with ID ${input.clientId} not found.`)
            throw new EntityNotFoundError(IngestionClient, input.clientId)
        }

        if (!ingestionClient.segment) {
            const defaultSegment = await this.ingestionClientSegmentRepository.findOne({
                where: { id: this.DEFAULT_OUTROS_SEGMENT_ID },
            })
            if (defaultSegment) {
                ingestionClient.segment = defaultSegment
            }
        }

        this.logger.log(
            `Found ingestion client ${ingestionClient.clientName} with ID ${input.clientId}.`,
        )

        return ingestionClient
    }
}
