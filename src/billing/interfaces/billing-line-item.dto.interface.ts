import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IBillingLineItemEntity } from './billing-line-item.entity.interface';

export interface IBillingLineItemCreateDto
  extends IEntityCreateDto<IBillingLineItemEntity> {}

export interface IBillingLineItemUpdateDto
  extends IEntityUpdateDto<IBillingLineItemEntity> {}

export interface IBillingLineItemFilterDto
  extends IEntityFilterData<IBillingLineItemEntity> {}
