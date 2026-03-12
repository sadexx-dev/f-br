import { Module } from '@nestjs/common';
import { AppInitializerService } from 'src/libs/app-initializer/services';

@Module({
  imports: [],
  providers: [AppInitializerService],
  exports: [AppInitializerService],
})
export class AppInitializerModule {}
