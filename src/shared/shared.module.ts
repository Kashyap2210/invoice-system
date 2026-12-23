import { Global, Module } from '@nestjs/common';
import { EntityController } from './controllers/entity.controller';
import { RegistryService } from './registry.service';

@Global()
@Module({
  controllers: [EntityController],
  providers: [RegistryService],
  exports: [RegistryService],
})
export class SharedModule {}
