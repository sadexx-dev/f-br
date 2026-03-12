export type EnvConfig = Readonly<{
  APP_PORT: number;
  APP_URL: string;
  INTERNAL_API_KEY: string;
  INTERNAL_API_SECRET: string;
  DEFAULT_USER_AGENT: string;
  NODE_ENV: string;
  FIRST_LAUNCH: boolean;
  SEND_LOG_TO_LOKI: boolean;
  JWT_ACCESS_TOKEN_EXPIRATION_TIME: number;
  JWT_ACCESS_TOKEN_PUBLIC_KEY_LOCAL: string;
  JWT_ACCESS_TOKEN_PUBLIC_KEY_DEV: string;
  JWT_ACCESS_TOKEN_PUBLIC_KEY_STAGE: string;
  POSTGRES_HOST: string;
  POSTGRES_PORT: number;
  POSTGRES_USER: string;
  POSTGRES_DB: string;
  POSTGRES_PASSWORD: string;
  POSTGRES_EXTERNAL_HOST: string;
  POSTGRES_EXTERNAL_PORT: number;
  POSTGRES_EXTERNAL_USER: string;
  POSTGRES_EXTERNAL_DB: string;
  POSTGRES_EXTERNAL_PASSWORD: string;
  AWS_REGION: string;
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  AWS_SQS_QUEUE_URL: string;
  AWS_SQS_INTERVAL_TIME_MIN: number;
}>;

export type RawEnvConfig = {
  [K in keyof EnvConfig]: string | undefined;
};

export type TConfigRules<T extends Record<string, unknown> = EnvConfig> = {
  [K in keyof T]: {
    required: boolean;
    validate: (value: string, fieldName: string) => void;
    transform: (value: string) => T[K];
  };
};

export type TValidators = Record<string, (value: string, fieldName: string) => void>;
export type TValidatorFactory = Record<string, (validValues: string[], fieldName: string) => (value: string) => void>;
export type TTransformations = Record<string, (value: string) => string | number | boolean>;
