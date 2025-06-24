import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IBillingLineItemEntity } from './billing-line-item.entity.interface';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';

export type IBillingLineItemCreateDtoExclude = 'clientId' | 'status';

export interface IBillingLineItemCreateDto
  extends Omit<
    IEntityCreateDto<IBillingLineItemEntity>,
    IBillingLineItemCreateDtoExclude
  > {
  clientId: number;
}

export interface IBillingLineItemUpdateDto
  extends IEntityUpdateDto<IBillingLineItemEntity> {
  id: number;
  action: BillingLineItemsActionEnum;
}

export interface IBillingLineItemFilterDto
  extends IEntityFilterData<IBillingLineItemEntity> {}
