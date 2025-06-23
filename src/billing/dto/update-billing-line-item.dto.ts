import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsPositive, IsString } from 'class-validator';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';
import { IBillingLineItemUpdateDto } from '../interfaces/billing-line-item.dto.interface';

export class UpdateBillingLineItemDto implements IBillingLineItemUpdateDto {
  @ApiProperty({
    example: 1,
    description: 'id',
    type: Number,
    required: true,
    name: 'id',
  })
  @IsPositive()
  id: number;

  @ApiProperty({
    example: 1,
    description: 'Bill ID',
    type: Number,
    required: true,
    name: 'billId',
  })
  @IsPositive()
  billId: number;

  // @ApiProperty({
  //   example: 1,
  //   description: 'Client ID',
  //   type: Number,
  //   required: true,
  //   name: 'clientId',
  // })
  // @IsPositive()
  clientId: number;

  @ApiProperty({
    example: 5,
    description: 'Inventory ID',
    type: Number,
    required: true,
    name: 'inventoryId',
  })
  @IsPositive()
  inventoryId: number;

  @ApiProperty({
    example: 2,
    description: 'Rate ID',
    type: Number,
    required: true,
    name: 'rateId',
  })
  @IsPositive()
  rateId: number;

  @ApiProperty({
    example: 100.5,
    description: 'Rate amount',
    type: Number,
    required: true,
    name: 'rateAmount',
  })
  @IsPositive()
  rateAmount: number;

  @ApiProperty({
    name: 'description',
    type: String,
    example: 'Office Chairs',
    maxLength: 512,
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: 3,
    description: 'Quantity',
    type: Number,
    required: true,
    name: 'quantity',
  })
  @IsPositive()
  quantity: number;

  @ApiProperty({
    example: 300.5,
    description: 'Total amount',
    type: Number,
    required: true,
    name: 'totalAmount',
  })
  @IsPositive()
  totalAmount: number;

  @ApiProperty({
    example: '20250601',
    description: 'Start date',
    type: String,
    required: true,
    name: 'startDate',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '20250630',
    description: 'End date',
    type: String,
    required: true,
    name: 'endDate',
  })
  @IsString()
  endDate: string;

  @IsEnum(BillingLineItemsActionEnum)
  @ApiProperty({
    example: BillingLineItemsActionEnum.UNCHANGE,
    enum: BillingLineItemsActionEnum,
    description: 'Action to be performed',
  })
  action: BillingLineItemsActionEnum;

  @ApiProperty({
    example: 2,
    description: 'Tenure Value',
    type: Number,
    name: 'tenureValue',
  })
  @IsPositive()
  tenureValue: number;

  normalizedTenureInDays: number;
}
