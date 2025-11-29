import { forwardRef, Module } from '@nestjs/common';
import { InventoryModule } from '@src/inventory/inventory.module';
import { UserModule } from '@src/user/user.module';
import { RateController } from './controllers/rate.controller';
import { RateRepository } from './repositories/rate.repository';
import { RateService } from './services/rate.service';

@Module({
  imports: [forwardRef(() => InventoryModule), UserModule],
  controllers: [RateController],
  providers: [RateService, RateRepository],
  exports: [RateService, RateRepository],
})
export class RateModule {}
