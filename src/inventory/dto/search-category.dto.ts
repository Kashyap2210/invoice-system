import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsPositive } from 'class-validator';
import { ICategoryEntityFilterDto } from 'invoice-system-common';

export class SearchCategoryDto implements ICategoryEntityFilterDto {
  @ApiProperty({
    name: 'id',
    type: [Number],
    required: false,
    example: [1],
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];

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
