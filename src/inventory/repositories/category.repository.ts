import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { ICategoryEntity } from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class CategoryRepository extends EntityManagerBaseService<ICategoryEntity> {
  getEntityClass(): new () => ICategoryEntity {
    return CategoryEntity;
  }

  // getInstance(
  //   dto: ICategoryCreateDto & { createdBy: number },
  //   entityManager?: EntityManager,
  // ): ICategoryEntity {
  //   const instance = this.getRepository(entityManager).create(dto);
  //   instance.createdBy = instance.updatedBy = dto.createdBy;
  //   return instance;
  // }

  // async create(
  //   Category: ICategoryEntity,
  //   entityManager?: EntityManager,
  // ): Promise<ICategoryEntity> {
  //   return this.getRepository(entityManager).save(Category);
  // }

  // async updateById(
  //   id: number,
  //   updateEntity: ICategoryEntity,
  //   entityManager?: EntityManager,
  // ): Promise<ICategoryEntity> {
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
