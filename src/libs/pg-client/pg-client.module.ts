import { Global, Module } from '@nestjs/common';
import { PgClientService } from 'src/libs/pg-client';

@Global()
@Module({
  providers: [PgClientService],
  exports: [PgClientService],
})
export class PgClientModule {}
