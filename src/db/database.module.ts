import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingLineItemEntity } from '@src/billing/entities/billing-line-item.entity';
import { BillingEntity } from '@src/billing/entities/billing.entity';
import { InvoiceSequenceEntity } from '@src/billing/entities/invoice-sequence.entity';
import { ClientEntity } from '@src/client/entities/client.entity';
import { CategoryEntity } from '@src/inventory/entities/category.entity';
import { InventoryEntity } from '@src/inventory/entities/inventory.entity';
import { OrganizationEntity } from '@src/organization/entities/organization.entity';
import { RateEntity } from '@src/rate/entities/rate.entity';
import { UserEntity } from '@src/user/entities/user.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule], // make sure to import ConfigModule here
      useFactory: async (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DBHOST'),
        port: 3306,
        // username: configService.get<string>('DBUSERNAME'),
        username: configService.get<string>('DBUSERNAME'),
        password: configService.get<string>('DBPASSWORD'),
        database: configService.get<string>('DBNAME'),
        ssl:
          process.env.NODE_ENV === 'production'
            ? { rejectUnauthorized: false }
            : false,

        entities: [
          OrganizationEntity,
          ClientEntity,
          UserEntity,
          InventoryEntity,
          CategoryEntity,
          RateEntity,
          BillingEntity,
          BillingLineItemEntity,
          InvoiceSequenceEntity,
        ],
        synchronize: process.env.NODE_ENV === 'production' ? false : true,
        // logging: true,
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
