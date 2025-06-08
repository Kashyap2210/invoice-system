import { Module } from '@nestjs/common';
import { CategoryController } from './controller/category.controller';
import { InventoryController } from './controller/inventory.controller';
import { CategoryRepository } from './repositories/category.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { CategoryService } from './services/category.service';
import { InventoryService } from './services/inventory.service';
import { UserService } from '@src/user/service/user.service';
import { UserRepository } from '@src/user/repository/user.repository';

@Module({
  controllers: [InventoryController, CategoryController],
  providers: [
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
    UserService,
    UserRepository,
  ],
})
export class InventoryModule {}
