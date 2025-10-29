import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { IUserCreateDto, UserRolesEnum } from 'invoice-system-common';

export class CreateUserDto implements IUserCreateDto {
  @ApiProperty({
    type: String,
    example: 'John Doe',
    description: 'Full name of the user',
  })
  @IsString()
  @MaxLength(256)
  name: string;

  @ApiProperty({
    type: String,
    name: 'username',
    example: 'jhonDoe',
    description: 'username of user',
  })
  @IsString()
  @MaxLength(256)
  username: string;

  @IsString()
  @ApiProperty({
    description: 'Password for the u  ser account',
    type: String,
    name: 'password',
    example: 'P@ssw0rd123',
    required: true,
  })
  password: string;

  @ApiProperty({
    type: String,
    example: '+1234567890',
    description: 'Primary contact number',
  })
  @IsString()
  @MaxLength(64)
  contactNo: string;

  @ApiProperty({
    type: String,
    example: 'john.doe@example.com',
    description: 'Email ID',
  })
  @IsEmail()
  @MaxLength(128)
  emailId: string;

  // @ApiProperty({
  //   type: Number,
  //   example: 1,
  //   description: 'Organization ID the user belongs to',
  // })
  // @IsPositive()
  // organizationId: number;

  @ApiProperty({
    type: String,
    example: 'Jane Doe',
    description: 'Emergency contact name',
  })
  @IsString()
  @MaxLength(256)
  emergencyContactName: string;

  @ApiProperty({
    type: String,
    example: '+0987654321',
    description: 'Emergency contact number',
  })
  @IsString()
  @MaxLength(64)
  emergencyContactNo: string;

  @ApiProperty({
    type: String,
    example: 'jane.doe@example.com',
    description: 'Emergency contact email',
  })
  @IsEmail()
  @MaxLength(128)
  emergencyContactEmail: string;

  @ApiProperty({
    type: String,
    example: 'Sister',
    description: 'Relation with emergency contact',
  })
  @IsString()
  @MaxLength(128)
  emergencyContactRelation: string;

  @ApiProperty({
    type: String,
    example: '123 Main Street',
    description: 'User address',
  })
  @IsString()
  @MaxLength(512)
  address: string;

  @ApiProperty({ type: String, example: 'Mumbai', description: 'City' })
  @IsString()
  @MaxLength(128)
  city: string;

  @ApiProperty({ type: String, example: 'Maharashtra', description: 'State' })
  @IsString()
  @MaxLength(128)
  state: string;

  @ApiProperty({ type: String, example: 'India', description: 'Country' })
  @IsString()
  @MaxLength(128)
  country: string;

  @ApiProperty({ type: String, example: '400001', description: 'Zip code' })
  @IsString()
  @MaxLength(64)
  zipCode: string;

  @IsOptional()
  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Aadhar document file',
  })
  aadharFile?: Express.Multer.File;

  @IsOptional()
  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'PAN document file',
  })
  panFile?: Express.Multer.File;

  @ApiProperty({
    type: String,
    example: '1234-5678-9012',
    description: 'Aadhar number',
  })
  @IsString()
  @MaxLength(32)
  aadharNo: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/aadhar.jpg',
    description: 'URL to Aadhar document',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  aadharUrl?: string;

  @ApiProperty({
    type: String,
    example: 'ABCDE1234F',
    description: 'PAN number',
  })
  @IsString()
  @MaxLength(16)
  panNo: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/pan.jpg',
    description: 'URL to PAN document',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  panUrl?: string;

  @Transform(({ value }) => {
    // this will only work if transform is set to true in main.ts in the GlobalValidationPipes
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return Boolean(value);
  })
  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'Is this user a responsible person in the organization',
  })
  @IsBoolean()
  isResponsiblePerson: boolean;

  @ApiProperty({
    example: UserRolesEnum.STAFF,
    description: 'Role of the user',
    required: true,
  })
  @IsEnum(UserRolesEnum)
  role: UserRolesEnum;

  @ApiProperty({
    example: 1,
    description: 'ID of the inventory item',
    required: true,
  })
  @Type(() => Number)
  @IsPositive()
  organizationId: number;
}
