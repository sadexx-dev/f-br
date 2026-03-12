import {
  DeleteMessageBatchCommand,
  Message,
  QueueAttributeName,
  ReceiveMessageCommand,
  SQSClient,
  SQSClientConfig,
} from '@aws-sdk/client-sqs';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { LokiLogger } from 'src/libs/logger';
import { AwsConfigService } from 'src/libs/aws/config/services';
import { loadEnv } from 'src/config/env';

@Injectable()
export class AwsSQSService {
  private readonly sqsClient: SQSClient;
  private readonly queueUrl: string;
  private readonly lokiLogger = new LokiLogger(AwsSQSService.name);

  constructor(private readonly awsConfigService: AwsConfigService) {
    const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SQS_QUEUE_URL } = loadEnv();
    this.sqsClient = new SQSClient(
      this.awsConfigService.getStandardClientConfig<SQSClientConfig>(
        AWS_REGION,
        AWS_ACCESS_KEY_ID,
        AWS_SECRET_ACCESS_KEY,
      ),
    );

    this.queueUrl = AWS_SQS_QUEUE_URL;
  }

  public async pollMessages(): Promise<Message[]> {
    try {
      const receiveMessageCommand = new ReceiveMessageCommand({
        MessageAttributeNames: [QueueAttributeName.All],
        QueueUrl: this.queueUrl,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 20,
      });
      const { Messages } = await this.sqsClient.send(receiveMessageCommand);

      if (Messages && Messages.length > 0) {
        this.lokiLogger.log(`Received ${Messages.length} messages from AWS-SQS`);
        const receiptHandles = Messages.map((message) => message.ReceiptHandle);
        await this.deleteMessages(receiptHandles);

        return Messages;
      }
    } catch (error) {
      this.lokiLogger.error(`Failed to receive AWS-SQS messages: ${(error as Error).message}`);
      throw new ServiceUnavailableException('Failed to receive AWS-SQS messages');
    }

    return [];
  }

  private async deleteMessages(receiptHandles: (string | undefined)[]): Promise<void> {
    try {
      const deleteMessageBatchCommand = new DeleteMessageBatchCommand({
        QueueUrl: this.queueUrl,
        Entries: receiptHandles.map((receiptHandle, index) => ({
          Id: index.toString(),
          ReceiptHandle: receiptHandle,
        })),
      });
      await this.sqsClient.send(deleteMessageBatchCommand);
      this.lokiLogger.log('AWS-SQS Messages deleted successfully');
    } catch (error) {
      this.lokiLogger.error(`Failed to delete AWS-SQS messages: ${(error as Error).message}`);
      throw new ServiceUnavailableException('Failed to delete AWS-SQS messages');
    }
  }
}
