import { BadRequestException, Injectable } from '@nestjs/common';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import {
  ICategoryCreateDto,
  ICategoryEntityFilterDto,
  ICategoryUpdateDto,
} from '../interfaces/category.dto.interface';
import { ICategoryEntity } from '../interfaces/category.entity.interface';
import { CategoryRepository } from '../repositories/category.repository';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}
  async createCategoryEntity(
    currentUser: IUserEntity,
    dto: ICategoryCreateDto,
    entityManager?: EntityManager,
  ) {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    await this.validateExistingCategoryByName(
      currentUser,
      dto.name,
      undefined,
      entityManager,
    );

    const categoryInstance = this.categoryRepository.getInstance(
      { ...dto, createdBy: currentUser.id },
      entityManager,
    );

    categoryInstance.organizationId = currentUser.organizationId;

    const categoryEntity = await this.categoryRepository.create(
      categoryInstance,
      entityManager,
    );
    return categoryEntity;
  }

  async updateCategory(
    currentUser: IUserEntity,
    id: number,
    dto: ICategoryUpdateDto,
    entityManager?: EntityManager,
  ): Promise<ICategoryEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    let existingCategory: ICategoryEntity[] = [];
    if (dto.name) {
      existingCategory = await this.validateExistingCategoryByName(
        currentUser,
        dto.name,
        id,
        entityManager,
      );
    }

    const updateCategory: ICategoryEntity = {
      ...existingCategory[0],
      ...dto,
      updatedBy: currentUser.id,
      updatedOn: new Date(),
    };

    const updatedCategory: ICategoryEntity =
      await this.categoryRepository.updateById(
        id,
        updateCategory,
        entityManager,
      );

    return updatedCategory;
  }

  async getByFilter(
    currentUser: IUserEntity,
    filters: ICategoryEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<ICategoryEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    return this.categoryRepository.getByFilter(
      { ...filters, organizationId: [currentUser.organizationId] },
      entityManager,
    );
  }

  async deleteCategoryById(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    await this.categoryRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );

    return this.categoryRepository.deleteById(id, entityManager);
  }

  async validateExistingCategoryByName(
    currentUser: IUserEntity,
    categoryName: string,
    id?: number,
    entityManager?: EntityManager,
  ): Promise<ICategoryEntity[]> {
    const existingCategory = await this.categoryRepository.getByFilter(
      {
        name: [categoryName],
        organizationId: [currentUser.organizationId],
      },
      entityManager,
    );
    if (!id && existingCategory && existingCategory.length > 0) {
      throw new BadRequestException({
        key: 'name',
        message: `Category with name ${categoryName} already exists in your organization.`,
      });
    }
    if (
      id &&
      existingCategory &&
      existingCategory.length > 0 &&
      existingCategory[0].id !== id
    ) {
      throw new BadRequestException({
        key: 'name',
        message: `Category with name ${categoryName} already exists in your organization.`,
      });
    }
    return existingCategory;
  }

  async validatePresence<P>(
    currentUser: IUserEntity,
    propertyName: string,
    propertyValue: P[],
    entityManager?: EntityManager,
  ): Promise<ICategoryEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    return this.categoryRepository.validatePresence(
      propertyName,
      propertyValue,
      propertyName,
      entityManager,
    );
  }
}
