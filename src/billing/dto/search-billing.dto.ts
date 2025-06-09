import { ApiProperty } from "@nestjs/swagger";
import { IBillingEntityFilterDto } from "../interfaces/billing.dto.interface";
import { IsArray, IsOptional, IsPositive, IsString, MaxLength } from "class-validator";

export class SearchBillingDto implements IBillingEntityFilterDto {
  @ApiProperty({
    name: 'id',
    type: [Number],
    example: [1, 2],
    description: 'Filter by billing IDs',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];

  @ApiProperty({
    name: 'clientId',
    type: [Number],
    example: [10, 20],
    description: 'Filter by client IDs',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  clientId?: number[];

  @ApiProperty({
    name: 'organizationId',
    type: [Number],
    example: [1],
    description: 'Filter by organization IDs',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  organizationId?: number[];

  @ApiProperty({
    name: 'invoiceNo',
    type: [String],
    example: ['INV-001', 'INV-002'],
    description: 'Filter by invoice numbers',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(128, { each: true })
  invoiceNo?: string[];

  @ApiProperty({
    name: 'referenceClientId',
    type: [String],
    example: ['REF-100', 'REF-200'],
    description: 'Filter by reference client IDs',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(128, { each: true })
  referenceClientId?: string[];
}
