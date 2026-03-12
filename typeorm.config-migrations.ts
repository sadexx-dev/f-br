import { DataSource, DataSourceOptions } from 'typeorm';
import { dataSourceOptions } from 'typeorm.config';

export const typeOrmMigrationsConfig = new DataSource({
  ...dataSourceOptions,
  host: 'localhost',
} as DataSourceOptions);
