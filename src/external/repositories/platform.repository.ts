import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import ReportMetricReponse from 'src/app/reports/platform/domain/dtos/report.metric.response'
import { IPlatformRepository } from 'src/app/reports/platform/domain/interfaces/repositories/platform.repository.interface'
import { Platform } from 'src/domain/entities/platform.entity'
import { Repository } from 'typeorm'

@Injectable()
export class PlatformRepository implements IPlatformRepository {
  constructor(
    @InjectRepository(Platform)
    private platformRepository: Repository<Platform>,
  ) {}
  async findOne(data: Partial<Platform>): Promise<Platform> {
    return await this.platformRepository.findOne({ where: { ...data } })
  }

  async getAll(loadRelations = false): Promise<Platform[]> {
    return await this.platformRepository.find({
      order: {
        isActive: 'DESC',
      },
    })
  }

  async findById(id: number, loadRelations = false): Promise<Platform> {
    return await this.platformRepository.findOne({
      where: { id },
    })
  }

  async getReportsMetrics(): Promise<ReportMetricReponse[]> {
    const currentDate = new Date()

    const results = await this.platformRepository
      .createQueryBuilder('platform')
      .leftJoinAndSelect('platform.campaigns', 'campaign')
      .select('platform.name', 'platformName')
      .addSelect('platform.id', 'platformId')
      .addSelect(
        `SUM(CASE WHEN campaign.endDate >= :currentDate AND campaign.isDeleted = FALSE THEN 1 ELSE 0 END)`,
        'ongoing',
      )
      .addSelect(
        `SUM(CASE WHEN campaign.endDate < :currentDate AND campaign.isDeleted = FALSE THEN 1 ELSE 0 END)`,
        'finished',
      )
      .setParameter('currentDate', currentDate)
      .groupBy('platform.name')
      .addGroupBy('platform.id')
      .orderBy('ongoing', 'DESC')
      .addOrderBy('finished', 'DESC')
      .getRawMany()

    return results.map((row) => ({
      platformId: row.platformId,
      platformName: row.platformName,
      ongoing: parseInt(row.ongoing, 10) || 0,
      finished: parseInt(row.finished, 10) || 0,
    }))
  }

  async update(input: Partial<Platform>): Promise<Platform> {
    return await this.platformRepository.save(input)
  }
}
