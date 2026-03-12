import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { LokiLogger } from 'src/libs/logger';
import pg, { QueryResult } from 'pg';
import { loadEnv } from 'src/config/env';
import { IS_PRODUCTION } from 'src/common/constants';
import * as fs from 'node:fs';
import * as path from 'node:path';

@Injectable()
export class PgClientService implements OnModuleInit, OnModuleDestroy {
  private readonly lokiLogger = new LokiLogger(PgClientService.name);
  private pool: pg.Pool;

  public onModuleInit(): void {
    const envVariables = loadEnv();

    this.pool = new pg.Pool({
      host: envVariables.POSTGRES_EXTERNAL_HOST,
      port: envVariables.POSTGRES_EXTERNAL_PORT,
      user: envVariables.POSTGRES_EXTERNAL_USER,
      password: envVariables.POSTGRES_EXTERNAL_PASSWORD,
      database: envVariables.POSTGRES_EXTERNAL_DB,
      min: 1,
      max: 10,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      query_timeout: 10000,
      keepAlive: true,
      ssl: IS_PRODUCTION
        ? {
            rejectUnauthorized: true,
            ca: [fs.readFileSync(path.resolve(process.cwd(), 'global-bundle.pem')).toString()],
          }
        : false,
    });

    this.pool.on('error', (error: Error) => {
      this.lokiLogger.error('PgClientService pool error', error.stack);
    });

    this.lokiLogger.log('PgClientService pool initialized');
  }

  public async onModuleDestroy(): Promise<void> {
    await this.pool.end();
    this.lokiLogger.log('PgClientService pool closed');
  }

  public async query<T extends object = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    return await this.pool.query<T>(sql, params);
  }
}
