import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { IClientCreateDto } from '../interfaces/client.dto.interface';

export class CreateClientDto implements IClientCreateDto {
  @ApiProperty({
    type: String,
    example: 'Acme Corp',
    description: 'Client name',
    required: true,
  })
  @IsString()
  @MaxLength(512)
  name: string;

  @ApiProperty({
    type: Number,
    example: 123,
    description: 'Reference client',
  })
  @IsOptional()
  @IsPositive()
  referenceClientId: number;

  @ApiProperty({
    type: String,
    example: 'Jane Smith',
    description: 'Primary contact name',
    required: true,
  })
  @IsString()
  @MaxLength(256)
  primaryContactName: string;

  @ApiProperty({
    type: String,
    example: 1234567890,
    description: 'Primary contact number',
    required: true,
    maxLength: 64,
  })
  @IsString()
  primaryContactNumber: string;

  @ApiProperty({
    type: String,
    example: 'jane.smith@acme.com',
    description: 'Primary contact email',
    required: true,
  })
  @IsEmail()
  @MaxLength(128)
  primaryContactEmail: string;

  @ApiProperty({
    type: String,
    example: '123 Acme Street',
    description: 'Address',
    required: true,
  })
  @IsString()
  @MaxLength(512)
  address: string;

  @ApiProperty({
    type: String,
    example: '94107',
    description: 'Zip Code',
    required: true,
  })
  @IsString()
  @MaxLength(64)
  zipCode: string;

  @ApiProperty({
    type: String,
    example: 'San Francisco',
    description: 'City',
    required: true,
  })
  @IsString()
  @MaxLength(128)
  city: string;

  @ApiProperty({
    type: String,
    example: 'California',
    description: 'State',
    required: true,
  })
  @IsString()
  @MaxLength(128)
  state: string;

  @ApiProperty({
    type: String,
    example: 'USA',
    description: 'Country',
    required: true,
  })
  @IsString()
  @MaxLength(128)
  country: string;

  organizationId: number;
}
