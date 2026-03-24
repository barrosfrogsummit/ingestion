import Advertiser from "src/app/domain/interfaces/dtos/advertiser";
import AdvertiserCampaign from "src/app/domain/interfaces/dtos/advertiser.campaign";
import ConversionEvent from "../../usecases/dto/conversion.event";

export default interface IMetaGateway{
    getAllAdvertisers(): Promise<Advertiser[]>
    getAllAdvertiserCampaignsById(
        advertiserId: string,
    ): Promise<AdvertiserCampaign[]> 
    getAllConversionEvents(accountId: string): Promise<ConversionEvent[]>
}