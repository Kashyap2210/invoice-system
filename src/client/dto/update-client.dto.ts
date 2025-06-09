import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
  IsOptional,
} from 'class-validator';
import { IClientUpdateDto } from '../interfaces/client.dto.interface';

export class ClientUpdateDto implements IClientUpdateDto {
  @ApiPropertyOptional({
    type: String,
    example: 'Acme Corp',
    description: 'Client name',
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  name?: string;

  @ApiPropertyOptional({
    type: Number,
    example: 123,
    description: 'Reference client ID',
  })
  @IsOptional()
  @IsPositive()
  referenceClientId?: number;

  @ApiPropertyOptional({
    type: String,
    example: 'Jane Smith',
    description: 'Primary contact name',
  })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  primaryContactName?: string;

  @ApiPropertyOptional({
    type: String,
    example: 1234567890,
    description: 'Primary contact number',
    maxLength: 64,
  })
  @IsOptional()
  @IsString()
  primaryContactNumber?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'jane.smith@acme.com',
    description: 'Primary contact email',
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(128)
  primaryContactEmail?: string;

  @ApiPropertyOptional({
    type: String,
    example: '123 Acme Street',
    description: 'Address',
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  address?: string;

  @ApiPropertyOptional({
    type: String,
    example: '94107',
    description: 'Zip Code',
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  zipCode?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'San Francisco',
    description: 'City',
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  city?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'California',
    description: 'State',
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  state?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'USA',
    description: 'Country',
  })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  country?: string;

  organizationId?: number | undefined;
}
