import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IUserEntity extends IAuditColumnEntity {
  id: number;
  name: string;
  username: string;
  password: string;
  contactNo: string;
  emailId: string;
  organizationId: number;
  emergencyContactName: string;
  emergencyContactNo: string;
  emergencyContactEmail: string;
  emergencyContactRelation: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  aadharNo: string;
  aadharUrl?: string;
  panNo: string;
  panUrl?: string;
  isResponsiblePerson: boolean;
}
