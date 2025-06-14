import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';
import { BillingActionEnum } from '../enums/billing.action.enum';
import {
  IBillingLineItemCreateDto,
  IBillingLineItemUpdateDto,
} from '../interfaces/billing-line-item.dto.interface';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import {
  IBillingUpdateTransactionInput,
  IBillingUpdateTransactionOutput,
} from './interface/billing-update.transaction.interface';

@Injectable()
export class BillingUpdateTransaction extends BaseTransaction<
  IBillingUpdateTransactionInput,
  IBillingUpdateTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,
    private readonly billingRepository: BillingRepository,
    private readonly billingLineItemService: BillingLineItemService,
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IBillingUpdateTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingUpdateTransactionOutput> {
    const { id, currentUser, dto, currentEntity, billingLineItems } = data;

    // initiliaze array for tracking
    const billingLineItemsToUpdate: IBillingLineItemUpdateDto[] = [];
    const billingLineItemsToCreate: IBillingLineItemCreateDto[] = [];
    const updatedBillingLineItems: IBillingLineItemEntity[] = [];

    // map of id, lineItemEntity from existing billing line items
    const billingLineItemIdEntityMap: Map<number, IBillingLineItemEntity> =
      new Map();
    for (const item of billingLineItems) {
      billingLineItemIdEntityMap.set(item.id, item);
    }

    const dtoLineItemIdEntityMap: Map<number, IBillingLineItemUpdateDto> =
      new Map();

    if (dto.lineItems && dto.action !== BillingActionEnum.CANCEL) {
      for (const item of dto.lineItems) {
        switch (item.action) {
          case BillingLineItemsActionEnum.CREATE:
            billingLineItemsToCreate.push(item);
            break;

          case BillingLineItemsActionEnum.UPDATE:
          case BillingLineItemsActionEnum.DELETE:
            billingLineItemsToUpdate.push(item);
            break;

          // Optional: Add default to catch unexpected actions
          default:
            // Consider logging or throwing an error for unrecognized action
            break;
        }
      }

      for (const item of billingLineItemsToUpdate) {
        dtoLineItemIdEntityMap.set(item.id, item);
      }

      if (billingLineItemsToCreate && billingLineItemsToCreate.length > 0) {
        await this.billingLineItemService.createBillingLineItemBulk(
          currentUser,
          billingLineItemsToCreate,
          currentEntity.id,
          currentEntity.clientId,
          manager,
        );
      }
    }

    for (const item of billingLineItemsToUpdate) {
      const existingLineItemEntity = billingLineItemIdEntityMap.get(item.id);
      if (!existingLineItemEntity) {
        throw new BadRequestException({
          key: 'id',
          message: `Billing line item with id: ${id} not found.`,
        });
      }
      const dtoLineItemEntity = dtoLineItemIdEntityMap.get(item.id);

      const updateEntity: IBillingLineItemUpdateDto = {
        ...existingLineItemEntity,
        ...dtoLineItemEntity,
      };

      const updatedEntity =
        await this.billingLineItemService.updateBillingLineItem(
          currentUser,
          item.id,
          updateEntity,
          currentEntity.id,
          currentEntity.clientId,
          manager,
        );
      updatedBillingLineItems.push(updatedEntity);
    }

    // line items are updated from above
    const { lineItems, ...rest } = dto;

    const updatedBilling = await this.billingRepository.updateById(
      id,
      { ...currentEntity, ...rest, updatedBy: currentUser.id },
      manager,
    );

    // const allBillingLineItems: IBillingLineItemEntity[] =
    //   await this.billingLineItemService.searchBillingLineItems(
    //     currentUser,
    //     {
    //       billId: [id],
    //     },
    //     manager,
    //   );

    return {
      billingEntity: updatedBilling,
      billingLineItems: updatedBillingLineItems,
      // billingLineItems: allBillingLineItems,
    };
  }
}
