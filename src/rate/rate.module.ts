import { forwardRef, Module } from '@nestjs/common';
import { InventoryModule } from '@src/inventory/inventory.module';
import { CategoryRepository } from '@src/inventory/repositories/category.repository';
import { CategoryService } from '@src/inventory/services/category.service';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { RateController } from './controllers/rate.controller';
import { RateRepository } from './repositories/rate.repository';
import { RateService } from './services/rate.service';
import { InventoryEntity } from '@src/inventory/entities/inventory.entity';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { InventoryRepository } from '@src/inventory/repositories/inventory.repository';
import { InventoryDeleteTransaction } from '@src/inventory/transactions/interfaces/inventory.delete.transaction';

@Module({
  imports: [forwardRef(() => InventoryModule)],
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
  ],
  exports: [RateService, RateRepository],
})
export class RateModule {}
