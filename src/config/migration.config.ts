import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Load environment variables
config({ path: join(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'edusmart',
  entities: isProduction
    ? [join(__dirname, '../entities/*.entity.js')]
    : [join(__dirname, '../entities/*.entity.ts')],
  migrations: isProduction
    ? [join(__dirname, '../migrations/*.js')]
    : [join(__dirname, '../migrations/*.ts')],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  migrationsRun: false,
});
