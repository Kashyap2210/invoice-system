import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';

// Load correct env file based on NODE_ENV
const envFile = `.${process.env.NODE_ENV || 'development'}.env`;
dotenv.config({ path: envFile });

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DBHOST,
  port: Number(process.env.DBPORT),
  username: process.env.DBUSERNAME,
  password: process.env.DBPASSWORD,
  database: process.env.DBNAME,
  entities: ['dist/**/*.entity.js'],
  migrations: ['dist/src/migrations/*.js'],
  synchronize: false,
});
