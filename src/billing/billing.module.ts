import { Module } from '@nestjs/common';
import { ClientModule } from '@src/client/client.module';
import { ClientRepository } from '@src/client/repositories/client.repository';
import { ClientService } from '@src/client/services/client.service';
import { DocumentModule } from '@src/document/document.module';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { InventoryModule } from '@src/inventory/inventory.module';
import { CategoryRepository } from '@src/inventory/repositories/category.repository';
import { CategoryService } from '@src/inventory/services/category.service';
import { OrganizationModule } from '@src/organization/organization.module';
import { OrganizationEntityRepository } from '@src/organization/repositories/organization.repository';
import { OrganizationService } from '@src/organization/service/organization.service';
import { RegistryService } from '@src/shared/registry.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
import { BillingController } from './controllers/billing.controller';
import { BillingLineItemRepository } from './repositories/billing-line-item.repository';
import { BillingRepository } from './repositories/billing.repository';
import { InvoiceSequenceRepository } from './repositories/invoice-sequence.repository';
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
    SharedModule,
  ],
  controllers: [BillingController],
  providers: [
    BillingService,
    BillingRepository,
    BillingCreateTransaction,
    BillingUpdateTransaction,
    OrganizationService,
    OrganizationEntityRepository,
    ClientService,
    ClientRepository,
    BillingLineItemService,
    BillingLineItemRepository,
    CategoryService,
    CategoryRepository,
    UserService,
    UserRepository,
    DocumentService,
    InvoiceSequenceService,
    InvoiceSequenceRepository,
    SupabaseService,
    UserCreateTransaction,
    UserUpdateTransaction,
    RegistryService,
  ],
})
export class BillingModule {}
