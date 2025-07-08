import { AuditColumnEntity } from '@src/helpers/audit-column.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IUserEntity } from '../interfaces/user.entity.interface';
import { UserRolesEnum } from '../enum/user.role.enum';

@Entity('user')
export class UserEntity extends AuditColumnEntity implements IUserEntity {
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
    name: 'username',
    type: 'varchar',
    length: 256,
  })
  username: string;

  @Column({
    name: 'password',
    type: 'varchar',
    length: 256,
  })
  password: string;

  @Column({
    name: 'contact_no',
    type: 'varchar',
    length: 64,
  })
  contactNo: string;

  @Column({
    name: 'email_id',
    type: 'varchar',
    length: 128,
  })
  emailId: string;

  @Column({
    name: 'organization_id',
    type: 'int',
  })
  organizationId: number;

  @Column({
    name: 'emergency_contact_name',
    type: 'varchar',
    length: 256,
  })
  emergencyContactName: string;

  @Column({
    name: 'emergency_contact_no',
    type: 'varchar',
    length: 64,
  })
  emergencyContactNo: string;

  @Column({
    name: 'emergency_contact_email',
    type: 'varchar',
    length: 128,
  })
  emergencyContactEmail: string;

  @Column({
    name: 'emergency_contact_relation',
    type: 'varchar',
    length: 128,
  })
  emergencyContactRelation: string;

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
    name: 'zip_code',
    type: 'varchar',
    length: 64,
  })
  zipCode: string;

  @Column({
    name: 'aadhar_no',
    type: 'varchar',
    length: 32,
  })
  aadharNo: string;

  @Column({
    name: 'aadhar_url',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  aadharUrl?: string;

  @Column({
    name: 'pan_no',
    type: 'varchar',
    length: 16,
  })
  panNo: string;

  @Column({
    name: 'pan_url',
    type: 'varchar',
    length: 512,
    nullable: true,
  })
  panUrl?: string;

  @Column({
    name: 'is_responsible_person',
    type: 'boolean',
    default: false,
  })
  isResponsiblePerson: boolean;

  @Column({
    type: 'enum',
    name: 'role',
    enum: UserRolesEnum,
  })
  role: UserRolesEnum;
}
