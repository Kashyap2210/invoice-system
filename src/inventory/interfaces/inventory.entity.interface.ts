import { IAuditColumnEntity } from '@src/helpers/interfaces/audit-column.entity.interface';

export interface IInventoryEntity extends IAuditColumnEntity {
  id: number;
  name: string;
  categoryId: number;
  description: string;
  organizationId: number;
}
