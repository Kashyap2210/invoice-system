import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { IBillingLineItemCreateDto } from 'invoice-system-common';

export class CreateBillingLineItemDto implements IBillingLineItemCreateDto {
  // @ApiProperty({
  //   example: 1,
  //   description: 'Bill ID',
  //   type: Number,
  //   name: 'name',
  // })
  // @IsPositive()
  // billId: number;

  // @ApiProperty({
  //   example: 1,
  //   description: 'Client ID',
  //   type: Number,
  //   name: 'clientId',
  // })
  // @IsPositive()
  // clientId: number;

  @ApiProperty({
    example: 5,
    description: 'Inventory ID',
    type: Number,
    name: 'inventoryId',
  })
  @IsPositive()
  inventoryId: number;

  @ApiProperty({
    example: 2,
    description: 'Rate ID',
    required: false,
    type: Number,
    name: 'rateId',
  })
  @IsOptional()
  @IsPositive()
  rateId?: number;

  @ApiProperty({
    example: 100.5,
    description: 'Rate amount',
    required: true,
    type: Number,
    name: 'rateAmount',
  })
  @IsPositive()
  rateAmount: number;

  @ApiProperty({
    example: 3,
    description: 'Quantity',
    type: Number,
    name: 'quantity',
  })
  @IsPositive()
  quantity: number;

  @ApiProperty({
    name: 'description',
    type: String,
    example: 'Office Chairs',
    maxLength: 512,
  })
  @IsString()
  description: string;

  // @ApiProperty({
  //   example: 300.5,
  //   description: 'Total amount',
  //   type: Number,
  //   name: 'totalAmount',
  // })
  // @IsPositive()
  totalAmount: number;

  @ApiProperty({
    example: '20250601',
    description: 'Start date',
    type: String,
    name: 'startDate',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '20250630',
    description: 'End date',
    type: String,
    name: 'endDate',
  })
  @IsString()
  endDate: string;

  billId: number;

  @ApiProperty({
    example: 4,
    description: 'Tenure value (hours for hourly billing)',
    type: Number,
    name: 'tenureValue',
  })
  @IsNumber()
  @IsPositive()
  tenureValue: number;

  @ApiProperty({
    example: 4,
    description: 'Normalized tenure used for invoice display',
    type: Number,
    name: 'normalizedTenureInDays',
  })
  @IsOptional()
  @IsNumber()
  normalizedTenureInDays: number;
}
