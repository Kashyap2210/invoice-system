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

  async deleteById(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const isDeleted = await this.getRepository(entityManager).delete(id);
    return isDeleted.affected === 1 ? true : false;
  }
}
