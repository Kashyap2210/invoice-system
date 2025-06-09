import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IBillingEntity extends IAuditColumnEntity {
  id: number;
  startDate: string;
  endDate: string;
  clientId: number;
  organizationId: number;
  invoiceNo: string;
  invoiceUrl: string;
  referenceClientId: string;
  totalAmount: number;
}
