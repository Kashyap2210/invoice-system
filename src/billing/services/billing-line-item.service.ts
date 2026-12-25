import { BadRequestException, Injectable } from '@nestjs/common';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { BaseService, IEntityConfig } from '@src/shared/base.service';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import {
  BillingLineItemStatusEnum,
  EntityList,
  EntityType,
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingLineItemFilterDto,
  IBillingLineItemUpdateDto,
  IUserEntity,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { BillingLineItemRepository } from '../repositories/billing-line-item.repository';

@Injectable()
export class BillingLineItemService extends BaseService<EntityList.BILLING_LINE_ITEM> {
  private get services() {
    return this.getServicesFromRegistry([EntityList.INVENTORY]);
  }

  constructor(
    private readonly billingLineItemRepository: BillingLineItemRepository,
    // private readonly inventoryService: InventoryService,
  ) {
    super(EntityList.BILLING_LINE_ITEM);
  }

  private get inventoryService() {
    return this.services.get(EntityList.INVENTORY) as InventoryService;
  }

  getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<EntityList.BILLING_LINE_ITEM>> {
    return this.billingLineItemRepository;
  }

  getEntityConfig(): IEntityConfig<EntityType<EntityList.BILLING_LINE_ITEM>> {
    return {
      [EntityList.BILLING]: {
        mappingProperties: ['billId'],
        searchProperty: 'id',
      },
      [EntityList.INVENTORY]: {
        mappingProperties: ['inventoryId'],
        searchProperty: 'id',
      },
      [EntityList.RATE]: {
        mappingProperties: ['rateId'],
        searchProperty: 'id',
      },
      [EntityList.USER]: {
        mappingProperties: ['createdBy', 'updatedBy'],
        searchProperty: 'id',
      },
    };
  }

  async createBillingLineItemBulk(
    currentUser: IUserEntity,
    dto: IBillingLineItemCreateDto[],
    billingId: number,
    clientId: number,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to create billing line item.',
      });
    }

    // validate dto details
    await this.validateLineItemCreateDtoDetails(
      currentUser,
      dto,
      billingId,
      clientId,
      entityManager,
    );

    const instances = await Promise.all(
      dto.map((lineItem) =>
        this.getInstanceBase(
          currentUser,
          {
            ...lineItem,
            billId: billingId,
            status: BillingLineItemStatusEnum.ACTIVE,
          },
          entityManager,
        ),
      ),
    );

    const entity = await this.billingLineItemRepository.createBulk(
      instances,
      entityManager,
    );

    return entity;
  }

  async updateBillingLineItem(
    currentUser: IUserEntity,
    id: number,
    dto: IBillingLineItemUpdateDto,
    billingId: number,
    clientId: number,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to update billing line item.',
      });
    }

    const [existingEntity] =
      await this.billingLineItemRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    // validate updateDto details
    await this.validateUpdateDtoDetails(
      dto,
      existingEntity,
      currentUser,
      billingId,
      clientId,
      entityManager,
    );

    // const { action, ...rest } = dto;
    const updateEntityFromDto: IBillingLineItemEntity = {
      ...existingEntity,
      ...dto,
    };
    delete updateEntityFromDto['action'];

    return this.updateByIdBase(
      id,
      { ...updateEntityFromDto, updatedBy: currentUser.id },
      entityManager,
    );
  }

  private async validateUpdateDtoDetails(
    dto: IBillingLineItemUpdateDto,
    existingEntity: IBillingLineItemEntity,
    currentUser: IUserEntity,
    billingId: number,
    clientId: number,
    entityManager?: EntityManager,
  ) {
    const updateDto: IBillingLineItemEntity = {
      ...existingEntity,
      ...dto,
    };

    // send it to validate details and check if already exists along with id
    await this.validateLineItemUpdateDtoDetails(
      currentUser,
      [updateDto],
      billingId,
      clientId,
      entityManager,
    );

    // // when a user is updating a line item a bill is already present in the db so we need to validate billId
    // console.log('updateDto', updateDto);
    // console.log('updateDto.billId', updateDto.billId);
    // await this.billingservice.validatePresence(
    //   currentUser,
    //   'id',
    //   [updateDto.billId],
    //   entityManager,
    // );
  }

  async searchBillingLineItems(
    currentUser: IUserEntity,
    filters: IBillingLineItemFilterDto,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to search billing line items.',
      });
    }
    return this.billingLineItemRepository.getByFilter(filters, entityManager);
  }

  async deleteBillingLineItem(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete billing line item.',
      });
    }

    await this.billingLineItemRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    return this.billingLineItemRepository.deleteById(id, entityManager);
  }

  private async validateLineItemCreateDtoDetails(
    currentUser: IUserEntity,
    dto: IBillingLineItemCreateDto[],
    billingId: number,
    clientId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    await this.inventoryService.validatePresence(
      currentUser,
      'id',
      dto.map((lineItem) => lineItem.inventoryId),
      entityManager,
    );

    // validate line-item should not exists for same credentials
    for (const item of dto) {
      const lineItemEntity: IBillingLineItemEntity[] =
        await this.billingLineItemRepository.getByFilter(
          {
            billId: [billingId],
            // no validtion for billing id as line-item is created from billing create transaction and at this point billing entity is not committed to the db
            inventoryId: [item.inventoryId],
          },
          entityManager,
        );
      if (lineItemEntity && lineItemEntity.length > 0) {
        throw new BadRequestException({
          key: 'lineItemEntity',
          message: `Line item for inventory with id: ${item.inventoryId} already exists for billing: ${billingId} for clientId: ${clientId}. Please modify existing line-item`,
        });
      }
    }
  }

  private async validateLineItemUpdateDtoDetails(
    currentUser: IUserEntity,
    dto: IBillingLineItemEntity[],
    billingId: number,
    clientId: number,
    entityManager?: EntityManager,
  ): Promise<void> {
    await this.inventoryService.validatePresence(
      currentUser,
      'id',
      dto.map((lineItem) => lineItem.inventoryId),
      entityManager,
    );

    // validate line-item should not exists for same credentials
    for (const item of dto) {
      const lineItemEntity: IBillingLineItemEntity[] =
        await this.billingLineItemRepository.getByFilter(
          {
            billId: [billingId],
            // no validtion for billing id as line-item is created from billing create transaction and at this point billing entity is not committed to the db
            inventoryId: [item.inventoryId],
          },
          entityManager,
        );
      if (
        lineItemEntity &&
        lineItemEntity.length > 0 &&
        lineItemEntity[0].id !== item.id
      ) {
        throw new BadRequestException({
          key: 'lineItemEntity',
          message: `Line item for inventory with id: ${item.inventoryId} already exists for billing: ${billingId} for clientId: ${clientId}. Please modify existing line-item`,
        });
      }
    }
  }
}
