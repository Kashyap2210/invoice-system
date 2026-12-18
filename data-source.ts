import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';

// Load correct env file based on NODE_ENV
const envFile = `.${process.env.NODE_ENV || 'development'}.env`;
dotenv.config({ path: envFile });

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === 'false'
      ? false
      : { rejectUnauthorized: false },
  schema: 'invoice_system',
  entities: ['dist/**/*.entity.js'],
  migrations: ['dist/src/migrations/*.js'],
  synchronize: false,
  extra: { max: 5 },
});
