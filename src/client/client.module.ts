import { Module } from '@nestjs/common';
import { SupabaseService } from '@src/document/services/supabase.service';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
import { UserModule } from '@src/user/user.module';
import { ClientController } from './controllers/client.controller';
import { ClientRepository } from './repositories/client.repository';
import { ClientService } from './services/client.service';

@Module({
  imports: [UserModule],
  controllers: [ClientController],
  providers: [
    ClientService,
    ClientRepository,
    UserService,
    SupabaseService,
    UserRepository,
    UserCreateTransaction,UserUpdateTransaction
  ],
})
export class ClientModule {}
