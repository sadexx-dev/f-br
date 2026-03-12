import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from 'src/app.module';
import {
  createFastifyAdapter,
  fastifyCookieOptions,
  fastifyCorsOptions,
  fastifyListenOptions,
} from 'src/config/fastify';
import { EnvConfig } from 'src/config/common/types';
import { FastifySerializerInterceptor } from 'src/common/interceptors';
import { API_PREFIX, ENVIRONMENT, IS_LOCAL } from 'src/common/constants';
import fastifyCookie from '@fastify/cookie';
import { SingleLokiLogger } from 'src/libs/logger';
import { setupGracefulShutdown } from 'src/common/lifecycle';

export let httpServer: NestFastifyApplication;

async function bootstrap(): Promise<void> {
  httpServer = await NestFactory.create<NestFastifyApplication>(AppModule, createFastifyAdapter());
  const configService = httpServer.get(ConfigService<EnvConfig>);

  httpServer.enableCors(fastifyCorsOptions());
  httpServer.enableShutdownHooks();
  httpServer.useGlobalInterceptors(new FastifySerializerInterceptor(httpServer.get(Reflector)));
  httpServer.setGlobalPrefix(API_PREFIX);
  await httpServer.register(fastifyCookie, fastifyCookieOptions());

  await httpServer.listen({
    port: configService.getOrThrow<number>('APP_PORT'),
    ...fastifyListenOptions(),
  });

  SingleLokiLogger.log(
    `You can access server on "${configService.getOrThrow<string>('APP_URL')}:${configService.getOrThrow<number>('APP_PORT')}/${API_PREFIX}"` +
      `\nCurrent Environment: ${ENVIRONMENT}`,
  );

  if (!IS_LOCAL) {
    setupGracefulShutdown(httpServer);
  }
}

void bootstrap();
