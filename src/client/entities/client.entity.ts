import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IClientEntity } from '../interfaces/client.entity.interface';

@Entity('client')
export class ClientEntity extends AuditColumnEntity implements IClientEntity {
  @PrimaryGeneratedColumn({
    name: 'id',
    type: 'int',
  })
  id: number;

  @Column({
    name: 'name',
    type: 'varchar',
    length: 512,
  })
  name: string;

  @Column({
    name: 'reference_client_id',
    type: 'int',
    nullable: true,
  })
  referenceClientId: number;

  @Column({
    name: 'organization_id',
    type: 'int',
  })
  organizationId: number;

  @Column({
    name: 'primary_contact_name',
    type: 'varchar',
    length: 256,
  })
  primaryContactName: string;

  @Column({
    name: 'primary_contact_number',
    type: 'varchar',
    length: 64,
  })
  primaryContactNumber: string;

  @Column({
    name: 'primary_contact_email',
    type: 'varchar',
    length: 128,
  })
  primaryContactEmail: string;

  @Column({
    name: 'address',
    type: 'varchar',
    length: 512,
  })
  address: string;

  @Column({
    name: 'zip_code',
    type: 'varchar',
    length: 64,
  })
  zipCode: string;

  @Column({
    name: 'city',
    type: 'varchar',
    length: 128,
  })
  city: string;

  @Column({
    name: 'state',
    type: 'varchar',
    length: 128,
  })
  state: string;

  @Column({
    name: 'country',
    type: 'varchar',
    length: 128,
  })
  country: string;
}
