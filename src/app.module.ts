import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './client/client.module';
import { OrganizationModule } from './organization/organization.module';
import { DatabaseModule } from './db/database.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { InventoryModule } from './inventory/inventory.module';
import { RateModule } from './rate/rate.module';

@Module({
  imports: [
    ClientModule,
    OrganizationModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    InventoryModule,
    RateModule,
],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
