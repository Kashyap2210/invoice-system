import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './client/client.module';
import { OrganizationModule } from './organization/organization.module';

@Module({
  imports: [ClientModule, OrganizationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
