import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { BaseService, IEntityConfig } from '@src/shared/base.service';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import {
  EntityList,
  EntityType,
  IInventoryCreateDto,
  IInventoryEntity,
  IInventoryEntityFilterDto,
  IInventoryUpdateDto,
  IUserEntity,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import { InventoryRepository } from '../repositories/inventory.repository';
import { InventoryDeleteTransaction } from '../transactions/interfaces/inventory.delete.transaction';
import { IInventoryDeleteTransactionInput } from '../transactions/interfaces/inventory.delete.transaction.interface';
import { CategoryService } from './category.service';

@Injectable()
export class InventoryService extends BaseService<EntityList.INVENTORY> {
  private get services() {
    return this.getServicesFromRegistry([EntityList.CATEGORY]);
  }

  constructor(
    private readonly inventoryRepository: InventoryRepository,
    @Inject(forwardRef(() => InventoryDeleteTransaction))
    private readonly inventoryDeleteTransaction: InventoryDeleteTransaction,
  ) {
    super(EntityList.INVENTORY);
  }

  private get categoryService(): CategoryService {
    return this.services.get(EntityList.CATEGORY) as CategoryService;
  }

  getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<EntityList.INVENTORY>> {
    return this.inventoryRepository;
  }

  getEntityConfig(): IEntityConfig<EntityType<EntityList.INVENTORY>> {
    return {
      [EntityList.CATEGORY]: {
        mappingProperties: ['categoryId'],
        searchProperty: 'id',
      },
      [EntityList.ORGANIZATION]: {
        mappingProperties: ['organizationId'],
        searchProperty: 'id',
      },
      [EntityList.USER]: {
        mappingProperties: ['createdBy', 'updatedBy'],
        searchProperty: 'id',
      },
    };
  }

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

    await this.validateCommonCreateUpdateDtoDetails(
      currentUser,
      dto,
      entityManager,
    );

    const inventoryInstance = await this.getInstanceBase(
      currentUser,
      { ...dto, organizationId: currentUser.organizationId },
      entityManager,
    );

    return this.createBase(inventoryInstance, entityManager);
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

    // from here we get the basic validation done that are common between create & update dto
    const [existingInventoryEntity]: IInventoryEntity[] =
      await this.validateCommonCreateUpdateDtoDetails(
        currentUser,
        dto,
        entityManager,
        id,
      );
    // the below validation we do only to validate that combination of name, categoryId, organizationId does not already exists in the current users organization
    const updateDto: IInventoryUpdateDto = Object.assign(
      new UpdateInventoryDto(),
      {
        name: dto.name ?? existingInventoryEntity.name,
        categoryId: dto.categoryId ?? existingInventoryEntity.id,
        description: dto.description ?? existingInventoryEntity.description,
      },
    );

    const [existingInventory] = await this.validateUpdateDtoAsCreateDto(
      currentUser,
      id,
      updateDto,
      entityManager,
    );

    const updatedEntity: IInventoryEntity = {
      ...existingInventory,
      ...dto,
      updatedBy: currentUser.id,
      updatedOn: new Date(),
    };

    return this.updateByIdBase(id, updatedEntity, entityManager);
  }

  async validateUpdateDtoAsCreateDto(
    currentUser: IUserEntity,
    id: number,
    dto: IInventoryUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IInventoryEntity[]> {
    const existingInventory: IInventoryEntity[] =
      await this.inventoryRepository.getByFilter(
        {
          ...(dto.name ? { name: [dto.name] } : {}),
          ...(dto.categoryId ? { categoryId: [dto.categoryId] } : {}),
          organizationId: [currentUser.organizationId],
        },
        entityManager,
      );

    if (
      existingInventory &&
      existingInventory.length > 0 &&
      existingInventory[0].id !== id
    ) {
      throw new BadRequestException({
        key: 'id',
        message: `Existing inventory with name ${dto.name} alreadyt exists for category ${dto.categoryId}.`,
      });
    }

    return existingInventory ?? [];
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

    return this.inventoryRepository.getByFilter(
      { ...filters, organizationId: [currentUser.organizationId] },
      entityManager,
    );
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

    await this.inventoryRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );

    const data: IInventoryDeleteTransactionInput = {
      currentUser,
      id,
    };

    return this.inventoryDeleteTransaction.run(data);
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
      Array.isArray(propertyValue) ? propertyValue : [propertyValue],
      propertName,
      entityManager,
    );
  }

  async validateCommonCreateUpdateDtoDetails(
    currentUser: IUserEntity,
    dto: IInventoryCreateDto | IInventoryUpdateDto,
    entityManager?: EntityManager,
    id?: number,
  ): Promise<IInventoryEntity[]> {
    if (
      dto.organizationId &&
      dto.organizationId !== currentUser.organizationId
    ) {
      throw new BadRequestException({
        key: 'organizationId',
        message: 'You can only create inventory item for your organization.',
      });
    }

    if (dto.categoryId) {
      await this.categoryService.validatePresence(
        currentUser,
        'id',
        [dto.categoryId],
        entityManager,
      );
    }

    if (dto.categoryId && dto.name) {
      const existingInventoryEntityWithSameName =
        await this.inventoryRepository.getByFilter(
          {
            name: [dto.name],
            categoryId: [dto.categoryId],
            organizationId: [currentUser.organizationId],
          },
          entityManager,
        );
      if (
        !id &&
        existingInventoryEntityWithSameName &&
        existingInventoryEntityWithSameName.length > 0
      ) {
        throw new BadRequestException({
          key: 'name',
          message: `Inventory with name : ${dto.name} already exists for categoryId: ${dto.categoryId}`,
        });
      }
    }

    let existingInventoryEntity: IInventoryEntity[] = [];
    if (id) {
      existingInventoryEntity = await this.inventoryRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );
    }
    return existingInventoryEntity;
  }
}
