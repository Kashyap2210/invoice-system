import { IBillingLineItemEntity } from './billing-line-item.entity.interface';
import { IBillingEntity } from './billing.entity.interface';

export interface IBillingCreateResponse {
  billingEntity: IBillingEntity;
  billingLineItems: IBillingLineItemEntity[];
}
