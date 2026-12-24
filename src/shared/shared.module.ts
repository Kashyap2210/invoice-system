import { Global, Module } from '@nestjs/common';
import { UserModule } from '@src/user/user.module';
import { EntityController } from './controllers/entity.controller';
import { RegistryService } from './registry.service';

@Global()
@Module({
  imports: [UserModule],
  controllers: [EntityController],
  providers: [RegistryService],
  exports: [RegistryService],
})
export class SharedModule {}
