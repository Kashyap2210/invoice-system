import { UpdateBillingDto } from '@src/billing/dto/update-billing.dto';
import {
  IBillingEntity,
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingResponse,
  IUserEntity,
} from 'invoice-system-common';

export interface IBillingUpdateTransactionInput {
  id: number;
  currentUser: IUserEntity;
  dto: UpdateBillingDto;
  currentEntity: IBillingEntity;
  billingLineItemsToCreate: IBillingLineItemCreateDto[];
  billingLineItemsToUpdate: IBillingLineItemEntity[];
  // billingLineItemsIdEntityMap: Map<number, IBillingLineItemEntity>;
}

export interface IBillingUpdateTransactionOutput extends IBillingResponse {}
