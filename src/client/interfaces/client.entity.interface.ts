import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IClientEntity extends IAuditColumnEntity {
  id: number;
  name: string;
  organizationId: number;
  referenceClientId?: number;
  primaryContactName: string;
  primaryContactNumber: number;
  primaryContactEmail: string;
  address: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
}
