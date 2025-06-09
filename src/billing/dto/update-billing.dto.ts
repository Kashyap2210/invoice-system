import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';
import { IBillingUpdateDto } from '../interfaces/billing.dto.interface';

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

  @ApiProperty({ example: 1, description: 'Organization ID' })
  @IsOptional()
  @IsPositive()
  organizationId?: number;

  @ApiProperty({ example: 'INV-20250601', description: 'Invoice number' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  invoiceNo?: string;

  //   @ApiProperty({ example: 'https://cdn.example.com/invoice.pdf', description: 'Invoice URL' })
  //   @IsOptional()
  //   @IsString()
  //   @MaxLength(512)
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
}
