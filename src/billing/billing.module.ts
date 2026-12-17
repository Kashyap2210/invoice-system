import { Module } from '@nestjs/common';
import { ClientModule } from '@src/client/client.module';
import { DocumentModule } from '@src/document/document.module';
import { InventoryModule } from '@src/inventory/inventory.module';
import { OrganizationModule } from '@src/organization/organization.module';
import { UserModule } from '@src/user/user.module';
import { BillingController } from './controllers/billing.controller';
import { BillingLineItemRepository } from './repositories/billing-line-item.repository';
import { BillingRepository } from './repositories/billing.repository';
import { InvoiceSequenceRepository } from './repositories/invoice-sequence.repository';
import { BillingDocumentService } from './services/billing-document.service';
import { BillingLineItemService } from './services/billing-line-item.service';
import { BillingService } from './services/billing.service';
import { InvoiceSequenceService } from './services/invoice-sequence.service';
import { BillingCreateTransaction } from './transactions/billing.create.transaction';
import { BillingUpdateTransaction } from './transactions/billing.update.transaction';

@Module({
  imports: [
    OrganizationModule,
    DocumentModule,
    ClientModule,
    InventoryModule,
    UserModule,
  ],
  controllers: [BillingController],
  providers: [
    BillingService,
    BillingRepository,
    BillingCreateTransaction,
    BillingUpdateTransaction,
    BillingLineItemService,
    BillingLineItemRepository,
    InvoiceSequenceService,
    InvoiceSequenceRepository,
    BillingDocumentService,
  ],
})
export class BillingModule {}
