import { BadRequestException, Logger } from '@nestjs/common';
import IIngestionClientCampaignRepository from 'src/app/reports/ingestion/domain/interfaces/repository/ingestion.client.campaign.repository.interface';
import IUnifiedReportDefaultSettingRepository from 'src/app/reports/unified/domain/interface/repository/unified.report.default.setting.repository.interface';
import UnifiedReportDefaultSetting from 'src/app/reports/unified/domain/entity/unified.report.default.setting.entity';
import UnifiedReportCampaignNotFoundError from 'src/domain/errors/unified.campaign.not.found';
import UnifiedReportDuplicateCampaignError from 'src/domain/errors/unified.report.duplicate.campaign.error';
import { In } from 'typeorm';

export default class UnifiedDataHelper {
  private static readonly logger = new Logger(UnifiedDataHelper.name);
  static validateForDuplicateCampaigns(
    campaignsDto: { campaignId: number }[],
  ) {
    this.logger.log('Starting duplicate campaign validation');
    const campaignIds = campaignsDto.map((campaign) => campaign.campaignId);
    const uniqueCampaignIds = new Set(campaignIds);

    if (uniqueCampaignIds.size !== campaignIds.length) {
      throw new UnifiedReportDuplicateCampaignError();
    }
  }

  static async validateCampaigns(
    campaignsDto: { campaignId: number }[],
    ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
  ) {
    this.logger.log('starting validateCampaigns');

    const uniqueIds = campaignsDto.map((dto) => dto.campaignId);

    const foundCampaigns = await ingestionClientCampaignRepository.find({
      where: { id: In(uniqueIds) },
    });

    if (foundCampaigns.length !== uniqueIds.length) {
      const foundIds = new Set(
        foundCampaigns.map((campaign) => campaign.id),
      );
      const missingId = uniqueIds.find((id) => !foundIds.has(id));

      throw new UnifiedReportCampaignNotFoundError(missingId.toString());
    }
  }

  static validateForDuplicateSettings(
    settingsDto: { settingId: number; enabled: boolean }[],
  ) {
    this.logger.log('Starting duplicate setting validation');
    const settingIds = settingsDto.map((setting) => setting.settingId);
    const uniqueSettingIds = new Set(settingIds);

    if (uniqueSettingIds.size !== settingIds.length) {
      throw new BadRequestException('Duplicate settings found in the input.');
    }
  }

  static async validateSettings(
    settingsDto: { settingId: number; enabled: boolean }[],
    unifiedReportDefaultSettingRepository: IUnifiedReportDefaultSettingRepository,
  ): Promise<UnifiedReportDefaultSetting[]> {
    this.logger.log('starting validateSettings');
    const settingIds = settingsDto.map((dto) => dto.settingId);
    if (settingIds.length === 0) {
      return [];
    }

    const foundSettings = await unifiedReportDefaultSettingRepository.find({
      where: { id: In(settingIds) },
    });

    if (foundSettings.length !== settingIds.length) {
      const foundIds = new Set(foundSettings.map((s) => s.id));
      const missingIds = settingIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(
        `The following setting IDs were not found: ${missingIds.join(', ')}`,
      );
    }
    return foundSettings;
  }
}
