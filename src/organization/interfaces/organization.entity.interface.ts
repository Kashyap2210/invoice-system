import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IOrganizationEntity extends IAuditColumnEntity {
  id: number;
  name: string;
  responsiblePersonName: string;
  primaryContactNo: string;
  secondaryContactNo: string;
  email: string;
  address: string;
  city: string;
  zipcode: string;
  state: string;
  country: string;
}
