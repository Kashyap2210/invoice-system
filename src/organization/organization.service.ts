import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import {
  IOrganizationCreateDto,
  IOrganizationEntityFilterDto,
} from './interfaces/organization.dtos.interface';
import { IOrganizationEntity } from './interfaces/organization.entity.interface';
import { OrganizationEntityRepository } from './repositories/organization.repository';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly organizationRepository: OrganizationEntityRepository,
  ) {}
  create(dto: IOrganizationCreateDto, entityManager?: EntityManager) {
    dto.address = JSON.stringify(dto.address);
    const organizationEntityInstance = this.organizationRepository.getInstance(
      dto,
      entityManager,
    );

    console.log('organizationEntityInstance', organizationEntityInstance);
    // organizationEntityInstance.createdBy = organizationEntityInstance.updatedBy = currentUser.id
    organizationEntityInstance.createdBy =
      organizationEntityInstance.updatedBy = 1;

    // return this.organizationRepository.create(organizationEntityInstance,currentUser,entityManager);
    return this.organizationRepository.create(
      organizationEntityInstance,
      entityManager,
    );
  }

  async search(
    filterDto: IOrganizationEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity[]> {
    return this.organizationRepository.getByFilter(filterDto, entityManager);
  }
}
