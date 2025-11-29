import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { OrganizationEntity } from '../entities/organization.entity';

@Injectable()
export class OrganizationEntityRepository extends EntityManagerBaseService<OrganizationEntity> {
  getEntityClass(): new () => OrganizationEntity {
    return OrganizationEntity;
  }
}
