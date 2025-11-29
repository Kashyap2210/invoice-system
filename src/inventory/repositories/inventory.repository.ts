import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { IInventoryEntity } from 'invoice-system-common';
import { InventoryEntity } from '../entities/inventory.entity';

@Injectable()
export class InventoryRepository extends EntityManagerBaseService<IInventoryEntity> {
  getEntityClass(): new () => IInventoryEntity {
    return InventoryEntity;
  }
}
