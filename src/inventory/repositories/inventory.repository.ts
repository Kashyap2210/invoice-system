import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { IInventoryEntity } from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { InventoryEntity } from '../entities/inventory.entity';

@Injectable()
export class InventoryRepository extends EntityManagerBaseService<IInventoryEntity> {
  getEntityClass(): new () => IInventoryEntity {
    return InventoryEntity;
  }

  // getInstance(
  //   dto: IInventoryCreateDto & { createdBy: number },
  //   entityManager?: EntityManager,
  // ): IInventoryEntity {
  //   const instance = this.getRepository(entityManager).create(dto);
  //   instance.createdBy = instance.updatedBy = dto.createdBy;
  //   return instance;
  // }

  // async create(
  //   Inventory: IInventoryEntity,
  //   entityManager?: EntityManager,
  // ): Promise<IInventoryEntity> {
  //   return this.getRepository(entityManager).save(Inventory);
  // }

  // async updateById(
  //   id: number,
  //   updateEntity: IInventoryEntity,
  //   entityManager?: EntityManager,
  // ): Promise<IInventoryEntity> {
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
