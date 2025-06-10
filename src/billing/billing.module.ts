import { Module } from '@nestjs/common';
import { ClientModule } from '@src/client/client.module';
import { ClientRepository } from '@src/client/repositories/client.repository';
import { ClientService } from '@src/client/services/client.service';
import { BillingController } from './controllers/billing.controller';
import { BillingRepository } from './repositories/billing.repository';
import { BillingService } from './services/billing.service';
import { BillingLineItemService } from './services/billing-line-item.service';

@Module({
  imports: [ClientModule],
  controllers: [BillingController],
  providers: [
    BillingService,
    BillingRepository,
    ClientService,
    ClientRepository,
    BillingLineItemService,
    BillingLineItemService,
  ],
})
export class BillingModule {}
