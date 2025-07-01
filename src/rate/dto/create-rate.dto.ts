import { ApiProperty } from '@nestjs/swagger';
import { CurrencyEnum } from '@src/enums/currency.enum';
import { IsPositive, IsString } from 'class-validator';
import { IRateCreateDto } from '../interfaces/rate.dto.interface';

export class CreateRateDto implements IRateCreateDto {
  @ApiProperty({
    example: 'USD',
    description: 'Currency code (e.g., USD, EUR)',
    required: true,
  })
  @IsString()
  currency: CurrencyEnum;

  @ApiProperty({
    example: 1,
    description: 'ID of the inventory item',
    required: true,
  })
  @IsPositive()
  inventoryId: number;

  // @ApiProperty({
  //   example: 1,
  //   description: 'ID of the organization',
  //   required: true,
  // })
  // @IsPositive()
  organizationId: number;

  @ApiProperty({
    example: 99.99,
    description: 'Rate value',
    required: true,
  })
  @IsPositive()
  rate: number;

  @ApiProperty({
    example: '2025-06-01',
    description: 'Start date for the rate',
    required: true,
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '2025-12-31',
    description: 'End date for the rate',
    required: true,
  })
  @IsString()
  endDate: string;
}
