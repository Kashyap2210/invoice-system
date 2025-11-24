import { Module } from '@nestjs/common';
import { DocumentModule } from '@src/document/document.module';
import { RegistryService } from '@src/shared/registry.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserController } from './controller/user.controller';
import { UserRepository } from './repository/user.repository';
import { UserService } from './service/user.service';
import { UserUpdateTransaction } from './transactions/user-update.transaction';
import { UserCreateTransaction } from './transactions/user.create.transaction';

@Module({
  imports: [DocumentModule, SharedModule],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    UserCreateTransaction,
    UserUpdateTransaction,
    RegistryService,
  ],
  exports: [UserService, UserRepository],
})
export class UserModule {}
