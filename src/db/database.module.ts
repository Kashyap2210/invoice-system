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
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        ssl:
          process.env.DATABASE_SSL === 'false'
            ? false
            : { rejectUnauthorized: false },
        schema: 'invoice_system',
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
        synchronize: false,
        migrationsRun: process.env.NODE_ENV === 'production',
        extra: { max: 5 },
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
