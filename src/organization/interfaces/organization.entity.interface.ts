import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IOrganizationEntity extends IAuditColumnEntity {
  id: number;
  name: string;
  responsible_person_name: string;
  contact_no: string;
  email: string;
  address: string;
  city: string;
  zipcode: string;
  state: string;
  country: string;
}
