import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@src/user/user.module';
import { OrganizationController } from './controller/organization.controller';
import { OrganizationEntity } from './entities/organization.entity';
import { OrganizationEntityRepository } from './repositories/organization.repository';
import { OrganizationService } from './service/organization.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrganizationEntity]), UserModule],
  controllers: [OrganizationController],
  providers: [OrganizationService, OrganizationEntityRepository],
  exports: [OrganizationService, OrganizationEntityRepository],
})
export class OrganizationModule {}
