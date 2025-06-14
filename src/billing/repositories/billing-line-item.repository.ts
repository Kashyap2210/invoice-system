import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/helpers/entity.base.manager';
import { EntityManager } from 'typeorm';
import { BillingLineItemEntity } from '../entities/billing-line-item.entity';
import { IBillingLineItemCreateDto } from '../interfaces/billing-line-item.dto.interface';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';

@Injectable()
export class BillingLineItemRepository extends EntityManagerBaseService<IBillingLineItemEntity> {
  getEntityClass(): new () => IBillingLineItemEntity {
    return BillingLineItemEntity;
  }

  getInstance(
    dto: IBillingLineItemCreateDto & { createdBy: number },
    entityManager?: EntityManager,
  ): IBillingLineItemEntity {
    const instance = this.getRepository(entityManager).create(dto);
    instance.createdBy = instance.updatedBy = dto.createdBy;
    console.log('instance', instance);
    return instance;
  }

  async create(
    BillingLineItem: IBillingLineItemEntity,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity> {
    return this.getRepository(entityManager).save(BillingLineItem);
  }

  async createBulk(
    billingLineItemEntities: IBillingLineItemEntity[],
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity[]> {
    return this.getRepository(entityManager).save(billingLineItemEntities);
  }

  async updateById(
    id: number,
    updateEntity: IBillingLineItemEntity,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity> {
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
