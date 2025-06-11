import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IBillingLineItemEntity extends IAuditColumnEntity {
  id: number;
  billId: number;
  clientId: number;
  inventoryId: number;
  rateId?: number | null;
  rateAmount?: number | null;
  quantity: number;
  totalAmount: number;
  startDate: string;
  endDate: string;
}
