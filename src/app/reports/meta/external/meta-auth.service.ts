import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import axios from 'axios'
import DebugTokenResponse from '../dtos/meta.token.debug.response'
import { TokensEnum } from '../../settings/enums/token.enum'
import { ITokenRepository } from 'src/domain/interfaces/repositories/token.repository.interface'
import * as adsSdk from 'facebook-nodejs-business-sdk'
import { TokenRepositoryToken } from '../../settings/settings.tokens'
import { SsmServiceToken } from 'src/app/app.tokens'
import { ISsmService } from 'src/app/domain/interfaces/external/ssm.service.interface'
import {
  resolveSsmParameterPath,
  SsmParameter,
} from 'src/app/config/ssm/ssm.parameter.enum'
@Injectable()
export default class MetaAuthService implements OnModuleInit {
  private readonly logger = new Logger(MetaAuthService.name)
  private appId = ''
  private appSecret = ''
  private metaGraphBaseUrl = ''

  constructor(
    @Inject(TokenRepositoryToken)
    private readonly tokenRepository: ITokenRepository,
    @Inject(SsmServiceToken)
    private readonly ssmService: ISsmService,
  ) {}

  async onModuleInit() {
    await this.loadMetaConfiguration()
    await this.loadCredentials()
  }

  private async loadMetaConfiguration() {
    this.appId = await this.ssmService.getParameter(
      resolveSsmParameterPath(SsmParameter.META_APP_ID),
      true,
    )
    this.appSecret = await this.ssmService.getParameter(
      resolveSsmParameterPath(SsmParameter.META_APP_SECRET),
      true,
    )
    this.metaGraphBaseUrl = await this.ssmService.getParameter(
      resolveSsmParameterPath(SsmParameter.META_GRAPH_BASE_URL),
      true,
    )
  }

  public async loadCredentials(): Promise<void> {
    this.logger.log('AuthService: Loading credentials and initializing SDK')
    const metaToken = await this.tokenRepository.findByKey(TokensEnum.META_KEY)
    adsSdk.FacebookAdsApi.init(metaToken.token)
  }

  public async debugToken(inputToken: string): Promise<DebugTokenResponse> {
    const url = `${this.metaGraphBaseUrl}/debug_token`
    const params = {
      input_token: inputToken,
      access_token: await this.getAppToken(),
    }

    try {
      const response = await axios.get<DebugTokenResponse>(url, { params })
      return response.data
    } catch (error) {
      this.logger.error('Error debugging token:', error)
      throw new Error('Failed to debug access token')
    }
  }

  private async getAppToken(): Promise<string> {
    const url = `${this.metaGraphBaseUrl}/oauth/access_token`
    const params = {
      client_id: this.appId,
      client_secret: this.appSecret,
      grant_type: 'client_credentials',
    }

    try {
      const response = await axios.get(url, { params })
      return response.data.access_token
    } catch (error) {
      this.logger.error('Error fetching App Access Token:', error)
      throw new Error('Failed to retrieve App Access Token')
    }
  }
}
