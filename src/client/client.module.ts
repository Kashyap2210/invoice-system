import { Module } from '@nestjs/common';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserModule } from '@src/user/user.module';
import { ClientController } from './controllers/client.controller';
import { ClientRepository } from './repositories/client.repository';
import { ClientService } from './services/client.service';

@Module({
  imports: [UserModule],
  controllers: [ClientController],
  providers: [ClientService, ClientRepository, UserService, UserRepository],
})
export class ClientModule {}
