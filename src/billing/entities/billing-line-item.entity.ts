import {
  AuditColumnEntity,
} from '../../helpers/audit-column.entity';
import {
  type Nullable,
  BillingLineItemStatusEnum,
  IBillingLineItemEntity,
} from 'invoice-system-common';
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('billing-line-item')
export class BillingLineItemEntity
  extends AuditColumnEntity
  implements IBillingLineItemEntity
{
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    type: 'int',
    name: 'billing_id',
  })
  billId: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'tenure_value',
  })
  tenureValue: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'normalized_tenure_in_days',
  })
  normalizedTenureInDays: number;

  // @Column({
  //   type: 'int',
  //   name: 'client_id',
  // })
  // clientId: number;

  @Column({
    type: 'int',
    name: 'inventory_id',
  })
  inventoryId: number;

  @Column({
    type: 'int',
    name: 'rate_id',
    nullable: true,
  })
  rateId?: Nullable<number>;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 512,
  })
  description: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'rate_amount',
    nullable: false,
  })
  rateAmount: number;

  @Column({
    name: 'discount',
    type: 'int',
    nullable: true,
  })
  discount: number;

  @Column({
    type: 'int',
    name: 'quantity',
  })
  quantity: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'total_amount',
    nullable: true,
  })
  totalAmount: number;

  @Column({
    type: 'varchar',
    name: 'start_date',
    nullable: true,
    length: 16,
  })
  startDate: string;

  @Column({
    type: 'varchar',
    name: 'end_date',
    nullable: true,
    length: 16,
  })
  endDate: string;

  @Column({
    type: 'enum',
    name: 'status',
    enum: BillingLineItemStatusEnum,
    default: BillingLineItemStatusEnum.ACTIVE,
  })
  status: BillingLineItemStatusEnum;
}
