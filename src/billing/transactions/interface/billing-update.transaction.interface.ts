import { UpdateBillingDto } from '@src/billing/dto/update-billing.dto';
import {
  IBillingEntity,
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingResponse,
  IClientEntity,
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
  clientEntity: IClientEntity;
}

export interface IBillingUpdateTransactionOutput extends IBillingResponse {}
