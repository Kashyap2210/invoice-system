import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IInvoiceSequenceEntity } from '../interfaces/invoice-sequence.entity.interface';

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
  billingId: number | null;

  @Column({
    name: 'invoice_no',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  invoiceNo: string | null;
}
