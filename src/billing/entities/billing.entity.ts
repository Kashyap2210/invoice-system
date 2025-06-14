import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import { BillingStatusEnum } from '../enums/billing.status.enum';

@Entity('billing')
export class BillingEntity extends AuditColumnEntity implements IBillingEntity {
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    name: 'start_date',
    type: 'date',
  })
  startDate: string;

  @Column({
    name: 'end_date',
    type: 'date',
  })
  endDate: string;

  @Column({
    name: 'client_id',
    type: 'int',
  })
  clientId: number;

  @Column({
    name: 'organization_id',
    type: 'int',
  })
  organizationId: number;

  @Column({
    name: 'invoice_no',
    type: 'varchar',
    length: 128,
  })
  invoiceNo: string;

  @Column({
    name: 'invoice_url',
    type: 'varchar',
    length: 512,
  })
  invoiceUrl: string;

  @Column({
    name: 'reference_client_id',
    type: 'varchar',
    length: 128,
  })
  referenceClientId: string;

  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  totalAmount: number;

  @Column({
    name: 'discount',
    type: 'int',
  })
  discount: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 })
  netBillingAmount: number;

  @Column({
    type: 'enum',
    name: 'status',
    enum: BillingStatusEnum,
    default: BillingStatusEnum.PENDING_APPROVAL,
  })
  status: BillingStatusEnum;
}
