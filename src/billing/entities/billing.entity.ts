import { AuditColumnEntity } from '../../helpers/audit-column.entity';
import {
  BillingRateTenureEnum,
  BillingStatusEnum,
  IBillingEntity,
} from 'invoice-system-common';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('billing')
export class BillingEntity extends AuditColumnEntity implements IBillingEntity {
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    name: 'start_date',
    type: 'varchar',
    length: 12,
  })
  startDate: string;

  @Column({
    enum: BillingRateTenureEnum,
    name: 'billing_rate_tenure',
    type: 'enum',
    default: BillingRateTenureEnum.MONTHLY,
  })
  billingRateTenure: BillingRateTenureEnum;

  @Column({
    name: 'end_date',
    type: 'varchar',
    length: 12,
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
    unique: true,
  })
  invoiceNo: string;

  @Column({
    name: 'invoice_url',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  invoiceUrl: string;

  @Column({
    name: 'reference_client_id',
    type: 'int',
    nullable: true,
  })
  referenceClientId: number;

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

  @Column({
    name: 'account_no',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  accountNumber?: string;

  @Column({
    name: 'ifsc_code',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  ifscCode: string;

  @Column({
    name: 'gst_number',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  gstNumber?: string;

  @Column({
    name: 'net_billing_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  netBillingAmount: number;

  @Column({
    type: 'enum',
    name: 'status',
    enum: BillingStatusEnum,
    default: BillingStatusEnum.PENDING_APPROVAL,
  })
  status: BillingStatusEnum;
}
