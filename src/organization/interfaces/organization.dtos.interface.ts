import { IEntityFilterData } from '@src/helpers/generics';
import { IOrganizationEntity } from './organization.entity.interface';

export interface IOrganizationCreateDto extends Partial<IOrganizationEntity> {}

export interface IOrganizationUpdateDto extends Partial<IOrganizationEntity> {}

export interface IOrganizationEntityFilterDto
  extends IEntityFilterData<IOrganizationEntity> {}
