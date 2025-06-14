import { CurrencyEnum } from '@src/enums/currency.enum';
import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IRateEntity } from '../interfaces/rate.entity.interface';

@Entity('rate')
export class RateEntity extends AuditColumnEntity implements IRateEntity {
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    type: 'enum',
    name: 'currency',
    enum: CurrencyEnum,
  })
  currency: CurrencyEnum;

  @Column({
    type: 'int',
    name: 'inventory_id',
  })
  inventoryId: number;

  @Column({
    type: 'int',
    name: 'organization_id',
  })
  organizationId: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  rate: number;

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
}
