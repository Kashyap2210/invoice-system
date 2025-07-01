import { ApiProperty } from '@nestjs/swagger';
import { CurrencyEnum } from '@src/enums/currency.enum';
import { IsEnum, IsOptional, IsPositive, IsString } from 'class-validator';
import { IRateUpdateDto } from '../interfaces/rate.dto.interface';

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

  @ApiProperty({
    example: 199.99,
    description: 'Rate value',
    required: false,
  })
  @IsOptional()
  @IsPositive()
  rate?: number;

  @ApiProperty({
    example: '2025-07-01',
    description: 'Start date for the rate',
    required: false,
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    example: '2025-12-31',
    description: 'End date for the rate',
    required: false,
  })
  @IsOptional()
  @IsString()
  endDate?: string;
}
