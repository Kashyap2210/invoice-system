import { IBillingLineItemEntity } from './billing-line-item.entity.interface';
import { IBillingEntity } from './billing.entity.interface';

export interface IBillingResponse {
  billingEntity: IBillingEntity;
  billingLineItems: IBillingLineItemEntity[];
}

export type IBillingSearchResponse = IBillingResponse[];
