import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/helpers/entity.base.manager';
import { ClientEntity } from '../entities/client.entity';
import { IClientEntity } from '../interfaces/client.entity.interface';
import { IClientCreateDto } from '../interfaces/client.dto.interface';
import { EntityManager } from 'typeorm';

@Injectable()
export class ClientRepository extends EntityManagerBaseService<IClientEntity> {
  getEntityClass(): new () => IClientEntity {
    return ClientEntity;
  }

  getInstance(
    dto: IClientCreateDto & { createdBy: number },
    entityManager?: EntityManager,
  ): IClientEntity {
    const instance = this.getRepository(entityManager).create(dto);
    instance.createdBy = instance.updatedBy = dto.createdBy;
    console.log('instance', instance);
    return instance;
  }

  async create(
    client: IClientEntity,
    entityManager?: EntityManager,
  ): Promise<IClientEntity> {
    return this.getRepository(entityManager).save(client);
  }

  async updateById(
    id: number,
    updateEntity: IClientEntity,
    entityManager?: EntityManager,
  ): Promise<IClientEntity> {
    await this.getRepository(entityManager).update(id, updateEntity);
    const updatedEntity = await this.getByFilter({ id: [id] }, entityManager);
    return updatedEntity[0];
  }

  async deleteById<P>(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const isDeleted = await this.getRepository(entityManager).delete(id);
    return isDeleted.affected === 1 ? true : false;
  }
}
