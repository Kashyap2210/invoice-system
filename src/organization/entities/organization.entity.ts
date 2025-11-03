import { AuditColumnEntity } from '../../helpers/audit-column.entity';
import {
  IOrganizationEntity,
  OrganizationStatusEnum,
  TemplateNameEnum,
} from 'invoice-system-common';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('organization')
export class OrganizationEntity
  extends AuditColumnEntity
  implements IOrganizationEntity
{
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
    name: 'responsible_person_name',
    type: 'varchar',
    length: 512,
  })
  responsiblePersonName: string;

  @Column({
    name: 'primary_contact_no',
    type: 'varchar',
    length: 64,
  })
  primaryContactNo: string;

  @Column({
    name: 'secondary_contact_No',
    type: 'varchar',
    length: 64,
  })
  secondaryContactNo: string;

  @Column({
    name: 'email',
    type: 'varchar',
    length: 128,
  })
  email: string;

  @Column({
    name: 'temp_password',
    type: 'varchar',
    length: 256,
    nullable: true,
  })
  tempPassword?: string | null;

  @Column({
    name: 'address',
    type: 'varchar',
    length: 512,
  })
  address: string;

  @Column({
    name: 'city',
    type: 'varchar',
    length: 128,
  })
  city: string;

  @Column({
    name: 'zipcode',
    type: 'varchar',
    length: 64,
  })
  zipcode: string;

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

  @Column({
    enum: TemplateNameEnum,
    name: 'template_name',
    type: 'enum',
    nullable: true,
  })
  templateName?: TemplateNameEnum;

  @Column({
    type: 'enum',
    name: 'status',
    enum: OrganizationStatusEnum,
    default: OrganizationStatusEnum.PENDING,
  })
  status: OrganizationStatusEnum;

  @Column({
    name: 'account_no',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  accountNumber: string;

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
}
