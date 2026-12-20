import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  BillingActionEnum,
  BillingRateTenureEnum,
  BillingStatusEnum,
  IBillingUpdateDto,
} from 'invoice-system-common';
import { UpdateBillingLineItemDto } from './update-billing-line-item.dto';

export class UpdateBillingDto implements IBillingUpdateDto {
  @ApiProperty({ example: '2025-06-01', description: 'Start date' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ example: '2025-06-30', description: 'End date' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({
    example: BillingRateTenureEnum.MONTHLY,
    enum: BillingRateTenureEnum,
    description: 'Billing rate tenure',
    required: false,
  })
  @IsOptional()
  @IsEnum(BillingRateTenureEnum)
  billingRateTenure?: BillingRateTenureEnum;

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
  @IsPositive()
  @MaxLength(128)
  referenceClientId?: number;

  @IsOptional()
  @ApiProperty({ example: 10000, description: 'Total amount' })
  @IsPositive()
  totalAmount?: number;

  @IsOptional()
  @ApiProperty({ example: 1, description: 'Discount amount', required: false })
  @IsNumber()
  @Min(0)
  discount: number;

  @IsEnum(BillingActionEnum)
  @ApiProperty({
    example: BillingActionEnum.APPROVE,
    enum: BillingActionEnum,
    description: 'Action to be performed',
  })
  action: BillingActionEnum;

  @ApiProperty({
    type: [UpdateBillingLineItemDto],
    description: 'Array of billing line items',
  })
  @ValidateNested({ each: true })
  @Type(() => UpdateBillingLineItemDto)
  lineItems?: UpdateBillingLineItemDto[];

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
    example: '1654987qd4a6sda98',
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

  status?: BillingStatusEnum;
}
