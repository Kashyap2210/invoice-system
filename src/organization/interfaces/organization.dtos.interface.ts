import { IEntityFilterData } from '@src/helpers/generics';
import { IOrganizationEntity } from './organization.entity.interface';
import { OrganizationActionEnum } from '../enums/organization.action.enum';

export interface IOrganizationCreateDto extends Partial<IOrganizationEntity> {}

export interface IOrganizationUpdateDto extends Partial<IOrganizationEntity> {
  action: OrganizationActionEnum;
}

export interface IOrganizationEntityFilterDto
  extends IEntityFilterData<IOrganizationEntity> {}
