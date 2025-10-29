import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { IUserUpdateDto, UserRolesEnum } from 'invoice-system-common';

export class UpdateUserDto implements IUserUpdateDto {
  @ApiProperty({ type: String, example: 'John Doe', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  name?: string;

  @ApiProperty({
    type: String,
    name: 'username',
    example: 'jhonDoe',
    description: 'username of user',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  username: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Password for the user account',
    example: 'P@ssw0rd123',
    required: false,
  })
  password?: string;

  @ApiProperty({ type: String, example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  contactNo?: string;

  @ApiProperty({
    type: String,
    example: 'john.doe@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(128)
  emailId?: string;

  // @ApiProperty({ type: Number, example: 1, required: false })
  // @IsOptional()
  // @IsNumber()
  // organizationId?: number;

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

  @ApiProperty({ type: String, example: 'Jane Doe', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  emergencyContactName?: string;

  @ApiProperty({ type: String, example: '+0987654321', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  emergencyContactNo?: string;

  @ApiProperty({
    type: String,
    example: 'jane.doe@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(128)
  emergencyContactEmail?: string;

  @ApiProperty({ type: String, example: 'Sister', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  emergencyContactRelation?: string;

  @ApiProperty({ type: String, example: '123 Main Street', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  address?: string;

  @ApiProperty({ type: String, example: 'Mumbai', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  city?: string;

  @ApiProperty({ type: String, example: 'Maharashtra', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  state?: string;

  @ApiProperty({ type: String, example: 'India', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  country?: string;

  @ApiProperty({ type: String, example: '400001', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  zipCode?: string;

  @ApiProperty({ type: String, example: '1234-5678-9012', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  aadharNo?: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/aadhar.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  aadharUrl?: string;

  @ApiProperty({ type: String, example: 'ABCDE1234F', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  panNo?: string;

  @ApiProperty({
    type: String,
    example: 'https://example.com/pan.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  panUrl?: string;

  @ApiProperty({ type: Boolean, example: true, required: false })
  @Type(() => Boolean)
  @IsOptional()
  @IsBoolean()
  isResponsiblePerson?: boolean;

  @ApiProperty({
    example: UserRolesEnum.STAFF,
    description: 'Role of the user',
    required: true,
  })
  @IsEnum(UserRolesEnum)
  role?: UserRolesEnum;

  @Type(() => Number)
  @ApiProperty({
    example: 1,
    description: 'ID of the inventory item',
    required: true,
  })
  @IsOptional()
  @IsPositive()
  organizationId: number;
}
