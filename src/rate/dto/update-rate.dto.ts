import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsPositive, IsString } from 'class-validator';
import { CurrencyEnum, IRateUpdateDto } from 'invoice-system-common';

export class UpdateRateDto implements IRateUpdateDto {
  @ApiProperty({
    example: 'USD',
    description: 'Currency code (e.g., USD, EUR)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsEnum(CurrencyEnum)
  currency?: CurrencyEnum;

  @ApiProperty({
    example: 1,
    description: 'ID of the inventory item',
    required: false,
  })
  @IsOptional()
  @IsPositive()
  inventoryId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID of the organization',
    required: false,
  })
  @IsOptional()
  @IsPositive()
  organizationId?: number;

  @Type(() => Number)
  @ApiProperty({
    example: 199.99,
    description: 'Rate value',
    required: false,
  })
  @IsOptional()
  @IsPositive()
  rate?: number;

  @ApiProperty({
    example: '20250701',
    description: 'Start date for the rate',
    required: false,
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    example: '20251231',
    description: 'End date for the rate',
    required: false,
  })
  @IsOptional()
  @IsString()
  endDate?: string;
}
