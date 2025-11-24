import { forwardRef, Module } from '@nestjs/common';
import { SupabaseService } from '@src/document/services/supabase.service';
import { InventoryModule } from '@src/inventory/inventory.module';
import { CategoryRepository } from '@src/inventory/repositories/category.repository';
import { InventoryRepository } from '@src/inventory/repositories/inventory.repository';
import { CategoryService } from '@src/inventory/services/category.service';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { InventoryDeleteTransaction } from '@src/inventory/transactions/interfaces/inventory.delete.transaction';
import { RegistryService } from '@src/shared/registry.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
import { RateController } from './controllers/rate.controller';
import { RateRepository } from './repositories/rate.repository';
import { RateService } from './services/rate.service';

@Module({
  imports: [forwardRef(() => InventoryModule), SharedModule],
  controllers: [RateController],
  providers: [
    RateService,
    RateRepository,
    InventoryService,
    InventoryRepository,
    InventoryDeleteTransaction,
    CategoryService,
    CategoryRepository,
    UserService,
    UserRepository,
    SupabaseService,
    UserCreateTransaction,
    UserUpdateTransaction,
    RegistryService,
  ],
  exports: [RateService, RateRepository],
})
export class RateModule {}
