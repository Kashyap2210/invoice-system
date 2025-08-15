import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseService } from '@src/document/services/supabase.service';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserModule } from '@src/user/user.module';
import { OrganizationController } from './controller/organization.controller';
import { OrganizationEntity } from './entities/organization.entity';
import { OrganizationEntityRepository } from './repositories/organization.repository';
import { OrganizationService } from './service/organization.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationEntity]), UserModule],
  controllers: [OrganizationController],
  providers: [
    OrganizationService,
    OrganizationEntityRepository,
    UserService,
    UserRepository,
    SupabaseService,
  ],
  exports: [OrganizationEntityRepository],
})
export class OrganizationModule {}
