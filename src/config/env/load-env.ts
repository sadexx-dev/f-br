import { validateAndTransformEnv } from 'src/config/env';
import { EnvConfig, RawEnvConfig } from 'src/config/common/types';
import { registerAs } from '@nestjs/config';
import { ENV_CONFIG_TOKEN } from 'src/config/common/constants';

export const loadEnv = registerAs(ENV_CONFIG_TOKEN, (): EnvConfig => {
  const rawEnv: RawEnvConfig = {
    APP_PORT: process.env['APP_PORT'],
    APP_URL: process.env['APP_URL'],
    INTERNAL_API_KEY: process.env['INTERNAL_API_KEY'],
    INTERNAL_API_SECRET: process.env['INTERNAL_API_SECRET'],
    DEFAULT_USER_AGENT: process.env['DEFAULT_USER_AGENT'],
    NODE_ENV: process.env['NODE_ENV'],
    FIRST_LAUNCH: process.env['FIRST_LAUNCH'],
    SEND_LOG_TO_LOKI: process.env['SEND_LOG_TO_LOKI'],
    JWT_ACCESS_TOKEN_EXPIRATION_TIME: process.env['JWT_ACCESS_TOKEN_EXPIRATION_TIME'],
    JWT_ACCESS_TOKEN_PUBLIC_KEY_LOCAL: process.env['JWT_ACCESS_TOKEN_PUBLIC_KEY_LOCAL'],
    JWT_ACCESS_TOKEN_PUBLIC_KEY_DEV: process.env['JWT_ACCESS_TOKEN_PUBLIC_KEY_DEV'],
    JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE: process.env['JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE'],
    POSTGRES_HOST: process.env['POSTGRES_HOST'],
    POSTGRES_PORT: process.env['POSTGRES_PORT'],
    POSTGRES_USER: process.env['POSTGRES_USER'],
    POSTGRES_DB: process.env['POSTGRES_DB'],
    POSTGRES_PASSWORD: process.env['POSTGRES_PASSWORD'],
    POSTGRES_EXTERNAL_HOST: process.env['POSTGRES_EXTERNAL_HOST'],
    POSTGRES_EXTERNAL_PORT: process.env['POSTGRES_EXTERNAL_PORT'],
    POSTGRES_EXTERNAL_USER: process.env['POSTGRES_EXTERNAL_USER'],
    POSTGRES_EXTERNAL_DB: process.env['POSTGRES_EXTERNAL_DB'],
    POSTGRES_EXTERNAL_PASSWORD: process.env['POSTGRES_EXTERNAL_PASSWORD'],
    AWS_REGION: process.env['AWS_REGION'],
    AWS_ACCESS_KEY_ID: process.env['AWS_ACCESS_KEY_ID'],
    AWS_SECRET_ACCESS_KEY: process.env['AWS_SECRET_ACCESS_KEY'],
    AWS_SQS_QUEUE_URL: process.env['AWS_SQS_QUEUE_URL'],
    AWS_SQS_INTERVAL_TIME_MIN: process.env['AWS_SQS_INTERVAL_TIME_MIN'],
  };

  return validateAndTransformEnv(rawEnv);
});
