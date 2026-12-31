import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  BillingRateTenureEnum,
  IBillingCreateDtoV2,
} from 'invoice-system-common';
import { CreateBillingLineItemDto } from './create-billing-line-item.dto';

export class CreateBillingDto implements IBillingCreateDtoV2 {
  @ApiProperty({
    example: '20250601',
    description: 'Start date of the billing period',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    name: 'billingRateTenure',
    enum: BillingRateTenureEnum,
    example: BillingRateTenureEnum.MONTHLY,
    required: true,
  })
  @IsEnum(BillingRateTenureEnum)
  billingRateTenure: BillingRateTenureEnum;

  @ApiProperty({
    example: '20250630',
    description: 'End date of the billing period',
  })
  @IsString()
  endDate: string;

  @ApiProperty({ example: 1, description: 'Client ID' })
  @IsPositive()
  clientId: number;

  organizationId: number;

  invoiceNo: string;

  invoiceUrl: string;

  @IsOptional()
  @ApiProperty({
    example: 456,
    description: 'Reference client ID',
    required: false,
  })
  @IsPositive()
  referenceClientId?: number;

  @ApiProperty({ example: '10000.00', description: 'Total amount' })
  @IsPositive()
  totalAmount: number;

  @ApiProperty({ example: 1, description: 'Discount amount' })
  @IsNumber()
  discount: number;

  @ApiProperty({
    type: [CreateBillingLineItemDto],
    description: 'Array of billing line items',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateBillingLineItemDto)
  lineItems: CreateBillingLineItemDto[];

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

  netBillingAmount: number;
}
