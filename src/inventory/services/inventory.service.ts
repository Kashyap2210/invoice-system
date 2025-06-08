import { BadRequestException, Injectable } from '@nestjs/common';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import {
  IInventoryCreateDto,
  IInventoryEntityFilterDto,
  IInventoryUpdateDto,
} from '../interfaces/inventory.dto.interface';
import { IInventoryEntity } from '../interfaces/inventory.entity.interface';
import { InventoryRepository } from '../repositories/inventory.repository';
import { CategoryService } from './category.service';

@Injectable()
export class InventoryService {
  constructor(
    private readonly inventoryRepository: InventoryRepository,
    private readonly categoryService: CategoryService,
  ) {}

  async createInventory(
    currentUser: IUserEntity,
    dto: IInventoryCreateDto,
    entityManager?: EntityManager,
  ): Promise<IInventoryEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to create inventory.',
      });
    }

    await this.categoryService.validatePresence(
      currentUser,
      'id',
      dto.categoryId,
      entityManager,
    );

    const existingInventory = await this.inventoryRepository.getByFilter(
      {
        name: [dto.name],
        categoryId: [dto.categoryId],
        organizationId: [currentUser.organizationId],
      },
      entityManager,
    );
    if (existingInventory && existingInventory.length > 0) {
      throw new BadRequestException({
        key: 'categoryId',
        message: ``,
      });
    }

    const inventoryInstance = this.inventoryRepository.getInstance(
      { ...dto, createdBy: currentUser.id },
      entityManager,
    );

    return this.inventoryRepository.create(inventoryInstance, entityManager);
  }

  async updateInventoryById(
    currentUser: IUserEntity,
    id: number,
    dto: IInventoryUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IInventoryEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to update inventory.',
      });
    }

    const [existingInventoryEntity] = await this.validatePresence(
      currentUser,
      'id',
      id,
      entityManager,
    );

    if (dto.categoryId) {
      await this.categoryService.validatePresence(
        currentUser,
        'id',
        dto.categoryId,
        entityManager,
      );
    }

    const updateDto: IInventoryUpdateDto = Object.assign(
      new UpdateInventoryDto(),
      {
        name: dto.name ?? existingInventoryEntity.name,
        categoryId: dto.categoryId ?? existingInventoryEntity.id,
        description: dto.description ?? existingInventoryEntity.description,
      },
    );

    const [existingInventory] = await this.inventoryRepository.getByFilter(
      {
        name: [updateDto.name],
        categoryId: [updateDto.categoryId],
        organizationId: [currentUser.organizationId],
      },
      entityManager,
    );
    if (existingInventory && existingInventory.id !== id) {
      throw new BadRequestException({
        key: 'id',
        message: `Existing inventory with name ${updateDto.name} alreadyt exists for category ${updateDto.categoryId}.`,
      });
    }

    const updatedEntity: IInventoryEntity = {
      ...existingInventory,
      ...dto,
      updatedBy: currentUser.id,
      updatedOn: new Date(),
    };

    return this.inventoryRepository.updateById(
      id,
      updatedEntity,
      entityManager,
    );
  }

  async getInventoryByFilter(
    currentUser: IUserEntity,
    filters: IInventoryEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IInventoryEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete inventory.',
      });
    }

    return this.inventoryRepository.getByFilter(filters, entityManager);
  }

  async deleteInventoryById(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete inventory.',
      });
    }

    const [existingInventory] = await this.inventoryRepository.getByFilter(
      { id: [id] },
      entityManager,
    );
    if (!existingInventory) {
      throw new BadRequestException({
        key: 'id',
        message: `Inventory with ID ${id} does not exist.`,
      });
    }

    return this.inventoryRepository.deleteById(id, entityManager);
  }

  async validatePresence(
    currentUser: IUserEntity,
    propertName: string,
    propertyValue: any,
    entityManager?: EntityManager,
  ): Promise<IInventoryEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    return this.inventoryRepository.validatePresence(
      propertName,
      [propertyValue],
      propertName,
      entityManager,
    );
  }
}
