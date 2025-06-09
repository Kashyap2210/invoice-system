import { ApiProperty } from '@nestjs/swagger';
import { IsPositive, IsString, MaxLength } from 'class-validator';
import { IBillingCreateDto } from '../interfaces/billing.dto.interface';

export class CreateBillingDto implements IBillingCreateDto {
  @ApiProperty({
    example: '2025-06-01',
    description: 'Start date of the billing period',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    example: '2025-06-30',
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
}
