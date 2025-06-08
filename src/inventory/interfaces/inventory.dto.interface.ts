import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IInventoryEntity } from './inventory.entity.interface';

export interface IInventoryCreateDto
  extends IEntityCreateDto<IInventoryEntity> {}

export interface IInventoryUpdateDto
  extends IEntityUpdateDto<IInventoryEntity> {}

export interface IInventoryEntityFilterDto
  extends IEntityFilterData<IInventoryEntity> {}
