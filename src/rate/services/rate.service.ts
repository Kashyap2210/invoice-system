import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  InventoryService,
} from '@src/inventory/services/inventory.service';
import {
  BaseService,
  IEntityConfig,
} from '@src/shared/base.service';
import {
  type Nullable,
  EntityList,
  IInventoryEntity,
  IRateCreateDto,
  IRateEntity,
  IRateEntityFilterDto,
  IRateUpdateDto,
  IUserEntity,
} from 'invoice-system-common';
import {
  EntityManager,
} from 'typeorm';
import {
  RateRepository,
} from '../repositories/rate.repository';

@Injectable()
export class RateService extends BaseService<EntityList.RATE> {
  constructor(
    private readonly rateRepository: RateRepository,

    @Inject(forwardRef(() => InventoryService))
    private readonly inventoryService: InventoryService,
  ) {
    super(EntityList.RATE);
  }

  getRepository(entityManager?: EntityManager) {
    return this.rateRepository;
  }

  getEntityConfig(): IEntityConfig<IRateEntity> {
    return {
      [EntityList.INVENTORY]: {
        mappingProperties: ['inventoryId'],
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

  async createRateEntity(
    currentUser: IUserEntity,
    dto: IRateCreateDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to create rate.',
      });
    }

    // inventory should exists in the organization
    await this.validateDtoDetails(currentUser, dto, entityManager);

    const rateInstance = await this.getInstanceBase(
      currentUser,
      {
        ...dto,
        organizationId: currentUser.organizationId,
      },
      entityManager,
    );

    const rateEntity: IRateEntity = await this.createBase(
      rateInstance,
      entityManager,
    );

    return rateEntity;
  }

  async updateRateById(
    currentUser: IUserEntity,
    id: number,
    dto: IRateUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to update rate.',
      });
    }

    const updateEntity: Nullable<IRateEntity> = await this.validateDtoDetails(
      currentUser,
      dto,
      entityManager,
      id,
    );
    if (!updateEntity) {
      throw new BadRequestException({
        key: 'updateEntity',
        message: 'Updated entity is required for updating the rate entity',
      });
    }

    const updatedEntity: IRateEntity = await this.updateByIdBase(
      id,
      { ...updateEntity, updatedBy: currentUser.id },
      entityManager,
    );

    return updatedEntity;
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: IRateEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to search rates.',
      });
    }

    return this.rateRepository.getByFilter(
      { ...filters, organizationId: [currentUser.organizationId] },
      entityManager,
    );
  }

  async deleteRateByIds(
    currentUser: IUserEntity,
    ids: number[],
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }

    return this.deleteByIdsBase(currentUser, ids, entityManager);
  }

  async deleteRateByFilters(
    currentUser: IUserEntity,
    filters: IRateEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }

    const existingRates = await this.rateRepository.getByFilter(
      filters,
      entityManager,
    );
    if (existingRates && existingRates.length === 0) return true;

    const existingRateEntities = await this.rateRepository.getByFilter(
      filters,
      entityManager,
    );
    return this.deleteByIdsBase(
      currentUser,
      existingRateEntities.map((entity) => entity.id),
      entityManager,
    );
  }

  private async validateDtoDetails(
    currentUser: IUserEntity,
    dto: IRateCreateDto | IRateUpdateDto,
    entityManager?: EntityManager,
    id?: number,
  ): Promise<Nullable<IRateEntity>> {
    if (
      dto.organizationId &&
      dto.organizationId !== currentUser.organizationId
    ) {
      throw new BadRequestException({
        key: 'organizationId',
        message:
          'Organization id cannot be changed once a rate for an inventory is created.',
      });
    }

    let existingRateEntity: IRateEntity[] = [];
    let updateEntity: Nullable<IRateEntity> = null;

    let inventoryEntity: IInventoryEntity[] = [];
    if (dto.inventoryId) {
      inventoryEntity = await this.inventoryService.validatePresence(
        currentUser,
        'id',
        dto.inventoryId,
        entityManager,
      );
    }

    if (id) {
      existingRateEntity = await this.rateRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );
      updateEntity = {
        ...existingRateEntity[0],
        ...dto,
      };
    }
    // rate should not exists for the same furniture in the organizaiton
    const existingRateEntityForCreate: IRateEntity[] =
      await this.rateRepository.getByFilter(
        {
          ...(dto.inventoryId ? { inventoryId: [dto.inventoryId] } : {}),
          organizationId: [currentUser.organizationId],
        },
        entityManager,
      );
    if (
      !id &&
      existingRateEntityForCreate &&
      existingRateEntityForCreate.length > 0
    ) {
      throw new BadRequestException({
        key: 'rate',
        message: `Rate already exists for inventory with name: '${inventoryEntity[0].name}' `,
      });
    }

    if (
      inventoryEntity &&
      inventoryEntity.length > 0 &&
      existingRateEntityForCreate &&
      existingRateEntityForCreate.length > 0 &&
      existingRateEntityForCreate[0].id !== id
    ) {
      throw new BadRequestException({
        key: 'rate',
        message: `Rate already exists for inventory with name: '${inventoryEntity[0].name}' `,
      });
    }

    return updateEntity;
  }
}
