import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { ICategoryEntity } from '../interfaces/category.entity.interface';

@Entity('category')
export class CategoryEntity extends AuditColumnEntity implements ICategoryEntity {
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
    name: 'organization_id',
    type: 'int',
  })
  organizationId: number;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  description?: string;
}
