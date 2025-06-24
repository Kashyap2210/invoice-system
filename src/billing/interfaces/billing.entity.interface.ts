import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';
import { BillingStatusEnum } from '../enums/billing.status.enum';
import { BillingRateTenureEnum } from '../enums/tenure.enum';

export interface IBillingEntity extends IAuditColumnEntity {
  id: number;
  startDate: string;
  endDate: string;
  clientId: number;
  billingRateTenure: BillingRateTenureEnum;
  organizationId: number;
  invoiceNo: string;
  invoiceUrl: string | null;
  referenceClientId: number;
  totalAmount: number;
  discount: number;
  status: BillingStatusEnum;
  netBillingAmount: number;
  accountNumber?: string;
  gstNumber?: string;
}
