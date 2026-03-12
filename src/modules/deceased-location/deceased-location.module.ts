import { Module } from '@nestjs/common';
import { DeceasedLocationService } from 'src/modules/deceased-location/services';
import { DeceasedLocationController } from 'src/modules/deceased-location/controllers';

@Module({
  controllers: [DeceasedLocationController],
  providers: [DeceasedLocationService],
})
export class DeceasedLocationModule {}
