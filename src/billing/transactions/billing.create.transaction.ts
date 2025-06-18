import { Inject, Injectable } from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import {
  IBillingCreateTransactionInput as IBillingCreateTransactionInput,
  IBillingCreateTransactionOutput as IBillingUpdateTransactionOutput,
} from './interface/billing-create.transaction.interface';

@Injectable()
export class BillingCreateTransaction extends BaseTransaction<
  IBillingCreateTransactionInput,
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
    data: IBillingCreateTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingUpdateTransactionOutput> {
    const { currentUser, dto } = data;
    const { lineItems, ...billingDto } = dto;

    const billingInstance = this.billingRepository.getInstance(
      { ...billingDto, createdBy: currentUser.id },
      manager,
    );
    const billingEntity = await this.billingRepository.create(
      billingInstance,
      manager,
    );
    console.log('billingEntity', billingEntity);

    let billingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      console.log('dto.lineItems', dto.lineItems);

      billingLineItems =
        await this.billingLineItemService.createBillingLineItemBulk(
          currentUser,
          dto.lineItems.map((item) => ({
            ...item,
            billId: billingEntity.id,
          })),
          billingEntity.id,
          dto.clientId,
          manager,
        );
      console.log('billingLineItems', billingLineItems);
    }
    return {
      billingEntity: billingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
