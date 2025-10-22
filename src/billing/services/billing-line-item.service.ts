import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { EntityManager } from 'typeorm';
import { CreateBillingLineItemDto } from '../dto/create-billing-line-item.dto';
import { BillingLineItemRepository } from '../repositories/billing-line-item.repository';
import { BillingService } from './billing.service';
import {
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingLineItemFilterDto,
  IBillingLineItemUpdateDto,
  IUserEntity,
} from 'invoice-system-common';

@Injectable()
export class BillingLineItemService {
  constructor(
    private readonly billingLineItemRepository: BillingLineItemRepository,
    @Inject(forwardRef(() => BillingService))
    private readonly billingservice: BillingService,
    private readonly inventoryService: InventoryService,
  ) {}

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

    console.log(1.1);

    // validate dto details
    await this.validateLineItemCreateDtoDetails(
      currentUser,
      dto,
      billingId,
      clientId,
      entityManager,
    );
    console.log(1.2);

    const instances = dto.map((lineItem) =>
      this.billingLineItemRepository.getInstance(
        { ...lineItem, billId: billingId, createdBy: currentUser.id },
        entityManager,
      ),
    );
    console.log(1.3);

    const entity = await this.billingLineItemRepository.createBulk(
      instances,
      entityManager,
    );

    console.log(1.4);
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
    console.log('dto-lorem', dto);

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

    return this.billingLineItemRepository.updateById(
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

  async deleteManyBillingLineItemsById(
    ids: number[],
    entityManager?: EntityManager,
  ): Promise<boolean> {
    await this.billingLineItemRepository.validatePresence(
      'id',
      ids,
      'id',
      entityManager,
    );
    const result = await this.billingLineItemRepository.deleteMany(
      ids,
      entityManager,
    );
    return result;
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
