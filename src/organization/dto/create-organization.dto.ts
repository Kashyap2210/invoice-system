import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { IOrganizationCreateDto } from 'invoice-system-common';

export class CreateOrganizationDto implements IOrganizationCreateDto {
  @ApiProperty({
    example: 'Tech Corp',
    description: 'Name of the organization',
    required: true,
  })
  @IsString()
  @MaxLength(512)
  name: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({
    example: 'John Doe',
    description: 'Name of the responsible person',
    required: true,
  })
  responsiblePersonName: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty({
    example: '+1234567890',
    description: 'Contact phone number',
    required: true,
  })
  primaryContactNo: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty({
    example: '+1234567890',
    description: 'Contact phone number',
    required: true,
  })
  secondaryContactNo: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({
    example: 'contact@techcorp.com',
    description: 'Email address',
    required: true,
  })
  email: string;

  @ApiProperty({
    description: 'Password for the organization account',
    type: String,
    name: 'tempPassword',
    example: 'P@ssw0rd123',
    required: false,
  })
  @IsString()
  @IsOptional()
  tempPassword?: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({
    example: '123 Tech Street',
    description: 'Street address',
    required: true,
  })
  address: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({
    example: 'San Francisco',
    description: 'City',
    required: true,
  })
  city: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty({
    example: '94107',
    description: 'Zip code or postal code',
    required: true,
  })
  zipcode: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({
    example: 'California',
    description: 'State or province',
    required: true,
  })
  state: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({ example: 'USA', description: 'Country', required: true })
  country: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({
    type: String,
    maxLength: 512,
    required: false,
    name: 'accountNumber',
    example: '1654987qd4a6sda98',
  })
  accountNumber: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({
    type: String,
    maxLength: 512,
    required: false,
    name: 'ifscCode',
    example: 'HDFC001234',
  })
  ifscCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  @ApiProperty({
    type: String,
    maxLength: 512,
    required: false,
    name: 'gstNumber',
    example: '1654987qd4a6sda98',
  })
  gstNumber?: string;
}
