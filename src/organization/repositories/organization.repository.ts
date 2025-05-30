import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/helpers/entity.base.manager';
import { EntityManager } from 'typeorm';
import { OrganizationEntity } from '../entities/organization.entity';
import { IOrganizationCreateDto } from '../interfaces/organization.dtos.interface';
import { IOrganizationEntity } from '../interfaces/organization.entity.interface';

@Injectable()
export class OrganizationEntityRepository extends EntityManagerBaseService<OrganizationEntity> {
  getEntityClass(): new () => OrganizationEntity {
    return OrganizationEntity;
  }

  getInstance(
    dto: IOrganizationCreateDto,
    entityManager?: EntityManager,
  ): IOrganizationEntity {
    const instance = this.getRepository(entityManager).create(dto);
    console.log('instance', instance);
    return instance;
  }

  async create(
    user: IOrganizationEntity,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    return this.getRepository(entityManager).save(user);
  }

  async updateById(
    id: number,
    updateEntity: IOrganizationEntity,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    await this.getRepository(entityManager).update(id, updateEntity);
    const updatedEntity = await this.getByFilter(
      { id: [id] },
      entityManager,
    )[0];

    return updatedEntity;
  }

  async deleteById<P>(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const isDeleted = await this.getRepository(entityManager).delete(id);
    return isDeleted.affected === 1 ? true : false;
  }
}
