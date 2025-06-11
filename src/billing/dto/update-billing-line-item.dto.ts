import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsString } from 'class-validator';
import { IBillingLineItemUpdateDto } from '../interfaces/billing-line-item.dto.interface';

export class UpdateBillingLineItemDto implements IBillingLineItemUpdateDto {
  @ApiProperty({
    example: 1,
    description: 'Bill ID',
    type: Number,
    required: false,
    name: 'billId',
  })
  @IsOptional()
  @IsPositive()
  billId?: number;

  @ApiProperty({
    example: 1,
    description: 'Client ID',
    type: Number,
    required: false,
    name: 'clientId',
  })
  @IsOptional()
  @IsPositive()
  clientId?: number;

  @ApiProperty({
    example: 5,
    description: 'Inventory ID',
    type: Number,
    required: false,
    name: 'inventoryId',
  })
  @IsOptional()
  @IsPositive()
  inventoryId?: number;

  @ApiProperty({
    example: 2,
    description: 'Rate ID',
    type: Number,
    required: false,
    name: 'rateId',
  })
  @IsOptional()
  @IsPositive()
  rateId?: number;

  @ApiProperty({
    example: 100.5,
    description: 'Rate amount',
    type: Number,
    required: false,
    name: 'rateAmount',
  })
  @IsOptional()
  @IsPositive()
  rateAmount?: number;

  @ApiProperty({
    example: 3,
    description: 'Quantity',
    type: Number,
    required: false,
    name: 'quantity',
  })
  @IsOptional()
  @IsPositive()
  quantity?: number;

  @ApiProperty({
    example: 300.5,
    description: 'Total amount',
    type: Number,
    required: false,
    name: 'totalAmount',
  })
  @IsOptional()
  @IsPositive()
  totalAmount?: number;

  @ApiProperty({
    example: '20250601',
    description: 'Start date',
    type: String,
    required: false,
    name: 'startDate',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    example: '20250630',
    description: 'End date',
    type: String,
    required: false,
    name: 'endDate',
  })
  @IsOptional()
  @IsString()
  endDate?: string;
}
