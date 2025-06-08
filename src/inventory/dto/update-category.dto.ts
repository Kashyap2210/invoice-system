import { ApiProperty } from '@nestjs/swagger';
import { ICategoryUpdateDto } from '../interfaces/category.dto.interface';
import { IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class UpdateCategoryDto implements ICategoryUpdateDto {
  @ApiProperty({
    example: 'Office Furniture',
    description: 'Name of the category',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  name?: string;

//   @ApiProperty({
//     example: 1,
//     description: 'Organization ID (optional if category is global)',
//     required: false,
//   })
//   @IsOptional()
//   @IsPositive()
//   organizationId?: number;

  @ApiProperty({
    example: 'All types of desks, chairs, cabinets, etc.',
    description: 'Description of the category',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;
}
