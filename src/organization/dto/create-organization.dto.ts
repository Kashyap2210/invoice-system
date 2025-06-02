import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
import { IOrganizationCreateDto } from '../interfaces/organization.dtos.interface';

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
}
