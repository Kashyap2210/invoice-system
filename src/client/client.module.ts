import { Module } from '@nestjs/common';
import { SupabaseService } from '@src/document/services/supabase.service';
import { UserModule } from '@src/user/user.module';
import { ClientController } from './controllers/client.controller';
import { ClientRepository } from './repositories/client.repository';
import { ClientService } from './services/client.service';

@Module({
  imports: [UserModule],
  controllers: [ClientController],
  providers: [ClientService, ClientRepository, SupabaseService],
  exports: [ClientService],
})
export class ClientModule {}
