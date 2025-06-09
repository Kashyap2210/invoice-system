import { CurrencyEnum } from '@src/enums/currency.enum';
import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IRateEntity extends IAuditColumnEntity {
  id: number;
  currency: CurrencyEnum;
  inventoryId: number;
  organizationId: number;
  rate: number;
  startDate: string;
  endDate: string;
}
