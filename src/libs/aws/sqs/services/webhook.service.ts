import { Injectable } from '@nestjs/common';
import { LokiLogger } from 'src/libs/logger';
import { AwsSQSService } from 'src/libs/aws/sqs/services';
import { loadEnv } from 'src/config/env';
import { Message } from '@aws-sdk/client-sqs';
import { EExtWebhookGroupNames } from 'src/libs/aws/sqs/common/enums';
import { NUMBER_OF_MILLISECONDS_IN_MINUTE } from 'src/common/constants';

@Injectable()
export class WebhookService {
  private readonly lokiLogger = new LokiLogger(WebhookService.name);
  private readonly AWS_SQS_INTERVAL_TIME_MIN: number;

  constructor(private readonly awsSQSService: AwsSQSService) {
    const { AWS_SQS_INTERVAL_TIME_MIN } = loadEnv();

    this.AWS_SQS_INTERVAL_TIME_MIN = AWS_SQS_INTERVAL_TIME_MIN;
  }

  public async startCheckStatusWebhook(): Promise<void> {
    await this.processAwsSQSQueue();
    const interval =
      this.AWS_SQS_INTERVAL_TIME_MIN * NUMBER_OF_MILLISECONDS_IN_MINUTE +
      Math.floor(Math.random() * NUMBER_OF_MILLISECONDS_IN_MINUTE);
    setTimeout(() => void this.startCheckStatusWebhook(), interval);
  }

  public async processAwsSQSQueue(): Promise<void> {
    const sqsMessages = await this.awsSQSService.pollMessages();

    if (sqsMessages.length > 0) {
      const deceasedLocationMessages: Message[] = [];

      for (const message of sqsMessages) {
        if (!message.Attributes) {
          this.lokiLogger.error(`Message does not have attributes: ${JSON.stringify(message)}`);
          continue;
        }

        if (message.Attributes.MessageGroupId === EExtWebhookGroupNames.DECEASED_LOCATION) {
          deceasedLocationMessages.push(message);
        }
      }

      this.lokiLogger.log(`Received ${deceasedLocationMessages.length} Deceased Location messages from AWS-SQS`);

      // TODO: V: call processing function

      await this.processAwsSQSQueue();
    }
  }
}
