import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsPositive, IsString } from 'class-validator';
import { CurrencyEnum, IRateCreateDto } from 'invoice-system-common';

export class CreateRateDto implements IRateCreateDto {
  @ApiProperty({
    example: 'USD',
    description: 'Currency code (e.g., USD, EUR)',
    required: true,
  })
  @IsString()
  @IsEnum(CurrencyEnum)
  currency: CurrencyEnum;

  @ApiProperty({
    example: 1,
    description: 'ID of the inventory item',
    required: true,
  })
  @IsPositive()
  inventoryId: number;

  @Type(() => Number)
  @ApiProperty({
    example: 99.99,
    description: 'Rate value',
    required: true,
  })
  @IsPositive()
  rate: number;

  @ApiProperty({
    example: '20250601',
    description: 'Start date for the rate',
    required: true,
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '20251231',
    description: 'End date for the rate',
    required: true,
  })
  @IsString()
  endDate: string;

  organizationId: number;
}
