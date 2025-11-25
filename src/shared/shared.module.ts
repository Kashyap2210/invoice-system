import { Module } from '@nestjs/common';
import { BaseService } from './base.service';
import { RegistryService } from './registry.service';

@Module({
  providers: [RegistryService],
  exports: [BaseService],
})
export class SharedModule {}
