import { UpdateBillingDto } from '@src/billing/dto/update-billing.dto';
import { IBillingLineItemCreateDto } from '@src/billing/interfaces/billing-line-item.dto.interface';
import { IBillingLineItemEntity } from '@src/billing/interfaces/billing-line-item.entity.interface';
import { IBillingEntity } from '@src/billing/interfaces/billing.entity.interface';
import { IBillingResponse } from '@src/billing/interfaces/billing.entity.response';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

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
