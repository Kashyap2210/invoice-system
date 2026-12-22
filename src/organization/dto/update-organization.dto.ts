import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  IOrganizationUpdateDto,
  OrganizationActionEnum,
} from 'invoice-system-common';

export type IOrganizationProfileUpdateDto = Omit<
  IOrganizationUpdateDto,
  'action'
> & {
  action?: OrganizationActionEnum;
};

export class UpdateOrganizationDto implements IOrganizationProfileUpdateDto {
  @ApiProperty({
    example: 'Tech Corp',
    description: 'Name of the organization',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  name?: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Name of the responsible person',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  responsiblePersonName?: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Contact phone number',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  primaryContactNo?: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Contact phone number',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  secondaryContactNo: string;

  @ApiProperty({
    example: 'contact@techcorp.com',
    description: 'Email address',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  email?: string;

  @ApiProperty({
    example: '123 Tech Street',
    description: 'Street address',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  address?: string;

  @ApiProperty({
    example: 'San Francisco',
    description: 'City',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  city?: string;

  @ApiProperty({
    example: '94107',
    description: 'Zip code or postal code',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  zipcode?: string;

  @ApiProperty({
    example: 'California',
    description: 'State or province',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  state?: string;

  @ApiProperty({
    example: 'USA',
    description: 'Country',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  country?: string;

  @IsOptional()
  @IsEnum(OrganizationActionEnum)
  @ApiProperty({
    example: OrganizationActionEnum.APPROVE,
    enum: OrganizationActionEnum,
    description: 'Action to be performed',
    required: false,
  })
  action?: OrganizationActionEnum;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  @ApiProperty({
    type: String,
    maxLength: 512,
    required: false,
    name: 'accountNumber',
    example: '1654987qd4a6sda98',
  })
  accountNumber?: string;

  @IsOptional()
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
