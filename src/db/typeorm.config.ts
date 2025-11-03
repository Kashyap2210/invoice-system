import {
  TypeOrmModuleOptions,
  TypeOrmModuleAsyncOptions,
} from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { OrganizationEntity } from '@src/organization/entities/organization.entity';

export default class TypeOrmConfig {
  static getOrmConfig(configService: ConfigService): TypeOrmModuleOptions {
    return {
      type: 'mysql',
      host: configService.get<string>('DBHOST'),
      port: Number(configService.get<string>('DBPORT')),
      username: configService.get<string>('DBUSERNAME'),
      password: configService.get<string>('DBPASSWORD'),
      database: configService.get<string>('DBNAME'),
      entities: [OrganizationEntity],
      migrations: ['src/migration/**/*.ts'],
      // synchronize: true,
      logging: true,
    };
  }
}

export const typeOrmConfigAsync: TypeOrmModuleAsyncOptions = {
  useFactory: async (
    configService: ConfigService,
  ): Promise<TypeOrmModuleOptions> => TypeOrmConfig.getOrmConfig(configService),
};
