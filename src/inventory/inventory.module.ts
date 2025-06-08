import { Module } from '@nestjs/common';
import { CategoryController } from './controller/category.controller';
import { InventoryController } from './controller/inventory.controller';
import { CategoryRepository } from './repositories/category.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { CategoryService } from './services/category.service';
import { InventoryService } from './services/inventory.service';

@Module({
  controllers: [InventoryController, CategoryController],
  providers: [
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
  ],
})
export class InventoryModule {}
