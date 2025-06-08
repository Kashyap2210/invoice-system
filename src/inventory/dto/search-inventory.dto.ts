import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsPositive } from 'class-validator';
import { IInventoryEntityFilterDto } from '../interfaces/inventory.dto.interface';

export class SearchInventoryDto implements IInventoryEntityFilterDto {
  @ApiProperty({
    name: 'id',
    type: [String],
    required: false,
    example: ['d3b07384-d9a1-11ed-afa1-0242ac120002'],
  })
  @IsOptional()
  @IsPositive({ each: true })
  @IsArray()
  id?: number[];

  @ApiProperty({
    name: 'categoryId',
    type: [Number],
    required: false,
    example: [1],
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  categoryId?: number[];

  @ApiProperty({
    name: 'organizationId',
    type: [Number],
    required: false,
    example: [1],
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  organizationId?: number[];
}
