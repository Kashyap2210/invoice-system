import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRepository } from '@src/user/repository/user.repository';
import { UserService } from '@src/user/service/user.service';
import { UserModule } from '@src/user/user.module';
import { OrganizationEntity } from './entities/organization.entity';
import { OrganizationController } from './controller/organization.controller';
import { OrganizationService } from './service/organization.service';
import { OrganizationEntityRepository } from './repositories/organization.repository';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationEntity]), UserModule],
  controllers: [OrganizationController],
  providers: [
    OrganizationService,
    OrganizationEntityRepository,
    UserService,
    UserRepository,
  ],
  exports: [OrganizationEntityRepository],
})
export class OrganizationModule {}
