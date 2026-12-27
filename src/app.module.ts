import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ResponseEnvelopeInterceptor } from './helpers/interceptors/response-envelope.interceptor';
import { AuthModule } from './auth/auth.module';
import { BillingModule } from './billing/billing.module';
import { ClientModule } from './client/client.module';
import { DatabaseModule } from './db/database.module';
import { DocumentModule } from './document/document.module';
import { InventoryModule } from './inventory/inventory.module';
import { OrganizationModule } from './organization/organization.module';
import { RateModule } from './rate/rate.module';
import { SharedModule } from './shared/shared.module';
import { UserModule } from './user/user.module';

// console.log('process.env.NODE_ENV', process.env.NODE_ENV);
// console.log({ envFilePath: `.${process.env.NODE_ENV}.env` });

@Module({
  imports: [
    SharedModule,
    ConfigModule.forRoot({
      envFilePath: `.${process.env.NODE_ENV}.env`,
      isGlobal: true,
    }),
    ClientModule,
    OrganizationModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    InventoryModule,
    RateModule,
    BillingModule,
    DocumentModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
  ],
})
export class AppModule {}
