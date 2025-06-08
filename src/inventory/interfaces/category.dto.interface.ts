import {
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from '@src/helpers/generics';
import { ICategoryEntity } from './category.entity.interface';

export type ICategoryCreateDtoExclude = 'organizationId';

export interface ICategoryCreateDto
  extends Omit<IEntityCreateDto<ICategoryEntity>, ICategoryCreateDtoExclude> {}

export interface ICategoryUpdateDto extends IEntityUpdateDto<ICategoryEntity> {}

export interface ICategoryEntityFilterDto
  extends IEntityFilterData<ICategoryEntity> {}
