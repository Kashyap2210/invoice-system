import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { IBillingEntity } from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { BillingEntity } from '../entities/billing.entity';

@Injectable()
export class BillingRepository extends EntityManagerBaseService<IBillingEntity> {
  getEntityClass(): new () => IBillingEntity {
    return BillingEntity;
  }

  // getInstance(
  //   dto: IBillingCreateDto & { createdBy: number },
  //   entityManager?: EntityManager,
  // ): IBillingEntity {
  //   const instance = this.getRepository(entityManager).create(dto);
  //   instance.createdBy = instance.updatedBy = dto.createdBy;
  //   // console.log('instance', instance);
  //   return instance;
  // }

  // async create(
  //   Billing: IBillingEntity,
  //   entityManager?: EntityManager,
  // ): Promise<IBillingEntity> {
  //   return this.getRepository(entityManager).save(Billing);
  // }

  // async updateById(
  //   id: number,
  //   updateEntity: IEntityUpdateDto<IBillingEntity> & { updatedBy: number },
  //   entityManager?: EntityManager,
  // ): Promise<IBillingEntity> {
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
