import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsPositive,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IBillingCreateDto } from '../interfaces/billing.dto.interface';
import { CreateBillingLineItemDto } from './create-billing-line-item.dto';

export class CreateBillingDto implements IBillingCreateDto {
  @ApiProperty({
    example: '20250601',
    description: 'Start date of the billing period',
  })
  @IsString()
  startDate: string;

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

  @ApiProperty({ example: 'REF-456', description: 'Reference client ID' })
  @IsString()
  @MaxLength(128)
  referenceClientId: string;

  @ApiProperty({ example: '10000.00', description: 'Total amount' })
  @IsString()
  @MaxLength(64)
  totalAmount: number;

  @ApiProperty({ example: 1, description: 'Discount amount' })
  @IsPositive()
  discount: number;

  @ApiProperty({
    type: [CreateBillingLineItemDto],
    description: 'Array of billing line items',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateBillingLineItemDto)
  lineItems: CreateBillingLineItemDto[];
}
