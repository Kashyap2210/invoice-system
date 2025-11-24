import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseService } from '@src/document/services/supabase.service';
import { RegistryService } from '@src/shared/registry.service';
import { SharedModule } from '@src/shared/shared.module';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserUpdateTransaction } from '@src/user/transactions/user-update.transaction';
import { UserCreateTransaction } from '@src/user/transactions/user.create.transaction';
import { UserModule } from '@src/user/user.module';
import { OrganizationController } from './controller/organization.controller';
import { OrganizationEntity } from './entities/organization.entity';
import { OrganizationEntityRepository } from './repositories/organization.repository';
import { OrganizationService } from './service/organization.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrganizationEntity]),
    UserModule,
    SharedModule,
  ],
  controllers: [OrganizationController],
  providers: [
    OrganizationService,
    OrganizationEntityRepository,
    UserService,
    UserRepository,
    SupabaseService,
    UserCreateTransaction,
    UserUpdateTransaction,
    RegistryService,
  ],
  exports: [OrganizationEntityRepository],
})
export class OrganizationModule {}
