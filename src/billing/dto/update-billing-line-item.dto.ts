import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import {
  BillingLineItemsActionEnum,
  IBillingLineItemUpdateDto,
} from 'invoice-system-common';

export class UpdateBillingLineItemDto implements IBillingLineItemUpdateDto {
  @IsOptional()
  @ApiProperty({
    example: 1,
    description: 'id',
    type: Number,
    required: false,
    name: 'id',
  })
  @IsPositive()
  id?: number;

  @IsOptional()
  @ApiProperty({
    example: 1,
    description: 'Bill ID',
    type: Number,
    required: false,
    name: 'billId',
  })
  @IsPositive()
  billId?: number;

  // @ApiProperty({
  //   example: 1,
  //   description: 'Client ID',
  //   type: Number,
  //   required: true,
  //   name: 'clientId',
  // })
  // @IsPositive()
  clientId?: number;

  @IsOptional()
  @ApiProperty({
    example: 5,
    description: 'Inventory ID',
    type: Number,
    required: false,
    name: 'inventoryId',
  })
  @IsPositive()
  inventoryId?: number;

  @IsOptional()
  @ApiProperty({
    example: 2,
    description: 'Rate ID',
    type: Number,
    required: false,
    name: 'rateId',
  })
  @IsPositive()
  rateId?: number;

  @IsOptional()
  @ApiProperty({
    example: 100.5,
    description: 'Rate amount',
    type: Number,
    required: false,
    name: 'rateAmount',
  })
  @IsPositive()
  rateAmount?: number;

  @IsOptional()
  @ApiProperty({
    name: 'description',
    type: String,
    example: 'Office Chairs',
    maxLength: 512,
  })
  @IsString()
  description?: string;

  @IsOptional()
  @ApiProperty({
    example: 3,
    description: 'Quantity',
    type: Number,
    required: false,
    name: 'quantity',
  })
  @IsPositive()
  quantity?: number;

  @IsOptional()
  @ApiProperty({
    example: 300.5,
    description: 'Total amount',
    type: Number,
    required: false,
    name: 'totalAmount',
  })
  @IsPositive()
  totalAmount?: number;

  @IsOptional()
  @ApiProperty({
    example: '20250601',
    description: 'Start date',
    type: String,
    required: false,
    name: 'startDate',
  })
  @IsString()
  startDate?: string;

  @IsOptional()
  @ApiProperty({
    example: '20250630',
    description: 'End date',
    type: String,
    required: false,
    name: 'endDate',
  })
  @IsString()
  endDate?: string;

  @IsEnum(BillingLineItemsActionEnum)
  @ApiProperty({
    example: BillingLineItemsActionEnum.UNCHANGE,
    enum: BillingLineItemsActionEnum,
    description: 'Action to be performed',
  })
  action: BillingLineItemsActionEnum;

  @IsOptional()
  @ApiProperty({
    example: 4,
    description: 'Tenure value (hours for hourly billing)',
    type: Number,
    name: 'tenureValue',
  })
  @IsNumber()
  @IsPositive()
  tenureValue?: number;

  @IsOptional()
  @ApiProperty({
    example: 4,
    description: 'Normalized tenure used for invoice display',
    type: Number,
    name: 'normalizedTenureInDays',
  })
  @IsNumber()
  normalizedTenureInDays?: number;
}
