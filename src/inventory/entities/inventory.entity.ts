import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { IInventoryEntity } from '../interfaces/inventory.entity.interface';

@Entity('inventory')
export class InventoryEntity
  extends AuditColumnEntity
  implements IInventoryEntity
{
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    name: 'name',
    type: 'varchar',
    length: 256,
  })
  name: string;

  @Column({
    name: 'category_id',
    type: 'int',
  })
  categoryId: number;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 512,
  })
  description: string;

  @Column({
    name: 'organization_id',
    type: 'int',
  })
  organizationId: number;
}
