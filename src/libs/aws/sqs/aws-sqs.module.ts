import { Module } from '@nestjs/common';
import { AwsConfigModule } from 'src/libs/aws/config/aws-config.module';
import { AwsSQSService, WebhookService } from 'src/libs/aws/sqs/services';

@Module({
  imports: [AwsConfigModule],
  providers: [WebhookService, AwsSQSService],
  exports: [WebhookService],
})
export class AwsSQSModule {}
