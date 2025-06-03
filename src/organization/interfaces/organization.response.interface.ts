import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { IOrganizationEntity } from './organization.entity.interface';

export interface IOrganizationSearchResponse extends IOrganizationEntity {
  users: IUserEntity[];
}
