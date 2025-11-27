import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { EntityList, EntityType } from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { RateEntity } from '../entities/rate.entity';

@Injectable()
export class RateRepository extends EntityManagerBaseService<
  EntityType<EntityList.RATE>
> {
  getEntityClass(): new () => EntityType<EntityList.RATE> {
    return RateEntity;
  }

  // getInstance(
  //   dto: IRateCreateDto & { createdBy: number },
  //   entityManager?: EntityManager,
  // ): EntityType<EntityList.RATE> {
  //   const instance = this.getRepository(entityManager).create(dto);
  //   instance.createdBy = instance.updatedBy = dto.createdBy;
  //   return instance;
  // }

  // async create(
  //   Rate: EntityType<EntityList.RATE>,
  //   entityManager?: EntityManager,
  // ): Promise<IRateEntity> {
  //   return this.getRepository(entityManager).save(Rate);
  // }

  // async updateById(
  //   id: number,
  //   updateEntity: EntityType<EntityList.RATE>,
  //   entityManager?: EntityManager,
  // ): Promise<EntityType<EntityList.RATE>> {
  //   await this.getRepository(entityManager).update(id, updateEntity);
  //   const updatedEntity = await this.getByFilter({ id: [id] }, entityManager);
  //   return updatedEntity[0];
  // }

  async deleteById<P>(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const isDeleted = await this.getRepository(entityManager).delete(id);
    return isDeleted.affected === 1 ? true : false;
  }
}
