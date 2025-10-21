import { UpdateBillingDto } from '@src/billing/dto/update-billing.dto';
import {
  IBillingEntity,
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingResponse,
  IClientEntity,
  IOrganizationEntity,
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
  organizationEntity: IOrganizationEntity;
}

export interface IBillingUpdateTransactionOutput extends IBillingResponse {}
