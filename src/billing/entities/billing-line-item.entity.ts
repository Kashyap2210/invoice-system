import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BillingLineItemStatusEnum } from '../enums/billing-line-item-status.enum';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';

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
    type: 'int',
    name: 'tenure_value',
  })
  tenureValue: number;

  @Column({
    type: 'int',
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
  rateId?: number | null;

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
