import { Module } from '@nestjs/common';
import { InventoryModule } from '@src/inventory/inventory.module';
import { CategoryRepository } from '@src/inventory/repositories/category.repository';
import { InventoryRepository } from '@src/inventory/repositories/inventory.repository';
import { CategoryService } from '@src/inventory/services/category.service';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { RateController } from './controllers/rate.controller';
import { RateRepository } from './repositories/rate.repository';
import { RateService } from './services/rate.service';
import { UserService } from '@src/user/service/user.service';
import { UserRepository } from '@src/user/repository/user.repository';

@Module({
  imports: [InventoryModule],
  controllers: [RateController],
  providers: [
    RateService,
    RateRepository,
    InventoryService,
    InventoryRepository,
    CategoryService,
    CategoryRepository,
    UserService,
    UserRepository,
  ],
})
export class RateModule {}
