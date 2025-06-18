import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IInvoiceSequenceEntity extends IAuditColumnEntity {
  id: number;
  billingId?: number | null;
  invoiceNo?: string | null;
}
