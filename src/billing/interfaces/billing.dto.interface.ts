import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IBillingEntity } from './billing.entity.interface';

export type IBillingCreateDtoExclude =
  | 'status'
  | 'invoiceUrl'
  | 'invoiceNo'
  | 'netBillingAmount';

export interface IBillingCreateDto
  extends Omit<IEntityCreateDto<IBillingEntity>, IBillingCreateDtoExclude> {}

export interface IBillingUpdateDto extends IEntityUpdateDto<IBillingEntity> {}

export interface IBillingEntityFilterDto
  extends IEntityFilterData<IBillingEntity> {}
