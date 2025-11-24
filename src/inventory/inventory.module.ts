import { forwardRef, Module } from '@nestjs/common';
import { SupabaseService } from '@src/document/services/supabase.service';
import { RateModule } from '@src/rate/rate.module';
import { RateRepository } from '@src/rate/repositories/rate.repository';
import { RateService } from '@src/rate/services/rate.service';
import { RegistryService } from '@src/shared/registry.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
import { CategoryController } from './controller/category.controller';
import { InventoryController } from './controller/inventory.controller';
import { CategoryRepository } from './repositories/category.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { CategoryService } from './services/category.service';
import { InventoryService } from './services/inventory.service';
import { InventoryDeleteTransaction } from './transactions/interfaces/inventory.delete.transaction';

@Module({
  imports: [forwardRef(() => RateModule), SharedModule],
  controllers: [InventoryController, CategoryController],
  providers: [
    InventoryDeleteTransaction,
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
    UserService,
    UserRepository,
    RateService,
    RateRepository,
    SupabaseService,
    UserCreateTransaction,
    UserUpdateTransaction,
    RegistryService,
  ],
  exports: [
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
  ],
})
export class InventoryModule {}
