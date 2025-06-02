import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { IUserEntity } from './user.entity.interface';

export interface IUserCreateDto extends IEntityCreateDto<IUserEntity> {}

export interface IUserUpdateDto extends IEntityUpdateDto<IUserEntity> {}

export interface IUserEntityFilterDto extends IEntityFilterData<IUserEntity> {}
