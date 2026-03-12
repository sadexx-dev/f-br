import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigModuleOptions } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { loadEnv } from 'src/config/env';
import { GlobalExceptionFilter } from 'src/common/filters';
import { HttpLoggingInterceptor, HttpRequestDurationInterceptor } from 'src/common/interceptors';
import { MetricsMiddleware } from 'src/common/middlewares';
import { AppInitializerModule } from 'src/libs/app-initializer/app-initializer.module';
import { TokensModule } from 'src/libs/tokens/tokens.module';
import { GuardsModule } from 'src/libs/guards/guards.module';
import { CustomPrometheusModule } from 'src/libs/prometheus/prometheus.module';
import { HealthModule } from 'src/libs/health/health.module';
import { HttpClientModule } from 'src/libs/http-client/http-client.module';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { PgClientModule } from 'src/libs/pg-client/pg-client.module';
import { typeOrmConfig } from 'typeorm.config';
import { AwsConfigModule } from 'src/libs/aws/config/aws-config.module';
import { AwsSQSModule } from 'src/libs/aws/sqs/aws-sqs.module';
import { DeceasedLocationModule } from 'src/modules/deceased-location/deceased-location.module';

const configModuleOptions: ConfigModuleOptions = {
  isGlobal: true,
  ignoreEnvFile: false,
  ignoreEnvVars: true,
  envFilePath: ['.env'],
  load: [loadEnv],
};

@Module({
  imports: [
    ConfigModule.forRoot(configModuleOptions),
    TypeOrmModule.forRoot(typeOrmConfig as TypeOrmModuleOptions),
    PgClientModule,
    AppInitializerModule,
    TokensModule,
    GuardsModule,
    CustomPrometheusModule,
    HealthModule,
    HttpClientModule,
    AwsConfigModule,
    AwsSQSModule,
    DeceasedLocationModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpRequestDurationInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpLoggingInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(MetricsMiddleware).forRoutes('*splat');
  }
}
