import {
    IEntityCreateDto,
    IEntityFilterData,
    IEntityUpdateDto,
} from '@src/helpers/generics';
import { IBillingEntity } from './billing.entity.interface';

export interface IBillingCreateDto extends IEntityCreateDto<IBillingEntity> {}

export interface IBillingUpdateDto extends IEntityUpdateDto<IBillingEntity> {}

export interface IBillingEntityFilterDto
  extends IEntityFilterData<IBillingEntity> {}
