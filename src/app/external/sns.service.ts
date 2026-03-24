import { Injectable, Logger } from '@nestjs/common';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import ISnsService from '../domain/interfaces/external/sns.service.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SnsService implements ISnsService {
  private readonly logger = new Logger(SnsService.name);
  private readonly snsClient: SNSClient;

  constructor() {
    this.snsClient = new SNSClient();
  }

  async publishMessage(topicArn: string, message: string): Promise<void> {
    const command = new PublishCommand({
      TopicArn: topicArn,
      Message: message,
      MessageGroupId: 'PUBLYA',
      MessageDeduplicationId: uuidv4(),
    });

    try {
      await this.snsClient.send(command);
      this.logger.log(`Message sent to SNS topic ${topicArn}`);
    } catch (error) {
      this.logger.error('Error sending message to SNS:', error);
      throw error;
    }
  }
}
