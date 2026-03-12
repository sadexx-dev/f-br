import {
  BeforeApplicationShutdown,
  Injectable,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LokiLogger } from 'src/libs/logger';

@Injectable()
export class AppInitializerService
  implements OnModuleInit, OnApplicationBootstrap, BeforeApplicationShutdown, OnApplicationShutdown, OnModuleDestroy
{
  private readonly lokiLogger = new LokiLogger(AppInitializerService.name);

  constructor(private readonly configService: ConfigService) {}

  public onModuleInit(): void {
    this.lokiLogger.verbose(`🔵 AppInitializerService initialized`);
    this.initializeDefaultTasks();
  }

  public onApplicationBootstrap(): void {
    this.lokiLogger.log(`🟢 AppInitializerService bootstrapped`);
  }

  public beforeApplicationShutdown(): void {
    this.lokiLogger.warn(`🟠 AppInitializerService is about to shut down...`);
  }

  public onApplicationShutdown(signal: string): void {
    this.lokiLogger.fatal(`🔴 AppInitializerService received shutdown signal: ${signal}`);
  }

  public onModuleDestroy(): void {
    this.lokiLogger.debug(`⚫ AppInitializerService module is being destroyed`);
  }

  private initializeDefaultTasks(): void {
    const firstLaunch = this.configService.getOrThrow<boolean>('FIRST_LAUNCH');

    if (firstLaunch) {
      this.lokiLogger.debug(`🚀 First launch detected. Initializing default tasks...`);
    }
  }
}
