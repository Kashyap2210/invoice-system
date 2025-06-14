import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsPositive } from 'class-validator';
import { IBillingLineItemFilterDto } from '../interfaces/billing-line-item.dto.interface';

export class SearchBillingLineItemDto implements IBillingLineItemFilterDto {
  @ApiProperty({
    example: [1, 2],
    description: 'Filter by line item IDs',
    type: [Number],
    required: false,
    name: 'id',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];

  @ApiProperty({
    example: [1, 10],
    description: 'Filter by bill IDs',
    type: [Number],
    required: false,
    name: 'billId',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  billId?: number[];

  @ApiProperty({
    example: [2, 5],
    description: 'Filter by client IDs',
    type: [Number],
    required: false,
    name: 'clientId',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  clientId?: number[];

  @ApiProperty({
    example: [10, 20],
    description: 'Filter by inventory IDs',
    type: [Number],
    required: false,
    name: 'inventoryId',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  inventoryId?: number[];
}
