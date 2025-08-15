import { Module } from '@nestjs/common';
import { DocumentModule } from '@src/document/document.module';
import { UserController } from './controller/user.controller';
import { UserRepository } from './repository/user.repository';
import { UserService } from './service/user.service';
import { UserCreateTransaction } from './transactions/user.create.transaction';

@Module({
  imports: [DocumentModule],
  controllers: [UserController],
  providers: [UserService, UserRepository, UserCreateTransaction],
  exports: [UserService, UserRepository],
})
export class UserModule {}
