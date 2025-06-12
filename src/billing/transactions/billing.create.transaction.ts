import { Inject, Injectable } from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import {
  IBillingTransactionInput,
  IBillingTransactionOutput,
} from './interface/billing-create.transaction.interface';

@Injectable()
export class BillingCreateTransaction extends BaseTransaction<
  IBillingTransactionInput,
  IBillingTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,
    private readonly billingRepository: BillingRepository,
    private readonly billingLineItemService: BillingLineItemService,
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IBillingTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingTransactionOutput> {
    const { currentUser, dto } = data;
    const billingInstance = this.billingRepository.getInstance(
      { ...dto, createdBy: currentUser.id },
      manager,
    );
    const billingEntity = await this.billingRepository.create(
      billingInstance,
      manager,
    );

    let billingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      console.log('dto.lineItems', dto.lineItems);

      billingLineItems =
        await this.billingLineItemService.createBillingLineItemBulk(
          currentUser,
          dto.lineItems,
          billingEntity.id,
          dto.clientId,
          manager,
        );
    }
    return {
      billingEntity: billingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
