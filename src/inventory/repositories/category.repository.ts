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
}
