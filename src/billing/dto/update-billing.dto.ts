import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { IBillingUpdateDto } from '../interfaces/billing.dto.interface';
import { BillingActionEnum } from '../enums/billing.action.enum';

export class UpdateBillingDto implements IBillingUpdateDto {
  @ApiProperty({ example: '2025-06-01', description: 'Start date' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ example: '2025-06-30', description: 'End date' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({ example: 1, description: 'Client ID' })
  @IsOptional()
  @IsPositive()
  clientId?: number;

  @ApiProperty({ example: 'INV-20250601', description: 'Invoice number' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  invoiceNo?: string;

  invoiceUrl?: string;

  @ApiProperty({ example: 'REF-456', description: 'Reference client ID' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  referenceClientId?: string;

  @ApiProperty({ example: '10000.00', description: 'Total amount' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  totalAmount?: number;

  @IsOptional()
  @ApiProperty({ example: 1, description: 'Discount amount', required: false })
  @IsPositive()
  discount: number;

  @IsEnum(BillingActionEnum)
  @ApiProperty({
    example: BillingActionEnum.APPROVE,
    enum: BillingActionEnum,
    description: 'Action to be performed',
  })
  action: BillingActionEnum;
}
