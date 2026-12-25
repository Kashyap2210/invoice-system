import {
  AuditColumnEntity,
} from '../../helpers/audit-column.entity';
import {
  type Nullable,
  IInvoiceSequenceEntity,
} from 'invoice-system-common';
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('invoice-sequence')
export class InvoiceSequenceEntity
  extends AuditColumnEntity
  implements IInvoiceSequenceEntity
{
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    name: 'billing_id',
    type: 'int',
    nullable: true,
  })
  billingId: Nullable<number>;

  @Column({
    name: 'invoice_no',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  invoiceNo: Nullable<string>;
}
