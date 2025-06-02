import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IClientEntity } from './client.entity.interface';

export interface IClientCreateDto extends IEntityCreateDto<IClientEntity> {}

export interface IClientUpdateDto extends IEntityUpdateDto<IClientEntity> {}

export interface IClientEntityFilterDto
  extends IEntityFilterData<IClientEntity> {}
