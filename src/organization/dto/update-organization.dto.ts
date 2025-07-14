import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { IOrganizationUpdateDto } from '../interfaces/organization.dtos.interface';
import { OrganizationStatusEnum } from '../enums/organization.status.enum';
import { OrganizationActionEnum } from '../enums/organization.action.enum';

export class UpdateOrganizationDto implements IOrganizationUpdateDto {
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

  @IsEnum(OrganizationActionEnum)
  @ApiProperty({
    example: OrganizationActionEnum.APPROVE,
    enum: OrganizationActionEnum,
    description: 'Action to be performed',
  })
  action: OrganizationActionEnum;
}
