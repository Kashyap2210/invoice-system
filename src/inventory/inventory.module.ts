import { forwardRef, Module } from '@nestjs/common';
import { RateModule } from '@src/rate/rate.module';
import { UserModule } from '@src/user/user.module';
import { CategoryController } from './controller/category.controller';
import { InventoryController } from './controller/inventory.controller';
import { CategoryRepository } from './repositories/category.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { CategoryService } from './services/category.service';
import { InventoryService } from './services/inventory.service';
import { InventoryDeleteTransaction } from './transactions/interfaces/inventory.delete.transaction';

@Module({
  imports: [forwardRef(() => RateModule), UserModule],
  controllers: [InventoryController, CategoryController],
  providers: [
    InventoryDeleteTransaction,
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
  ],
  exports: [
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
  ],
})
export class InventoryModule {}
