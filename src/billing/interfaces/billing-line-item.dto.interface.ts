import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IBillingLineItemEntity } from './billing-line-item.entity.interface';

export type IBillingLineItemCreateDtoExclude = 'clientId' | 'status' | 'billId';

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
}

export interface IBillingLineItemFilterDto
  extends IEntityFilterData<IBillingLineItemEntity> {}
