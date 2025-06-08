import { ApiProperty } from "@nestjs/swagger";
import { ICategoryCreateDto } from "../interfaces/category.dto.interface";
import { IsNumber, IsOptional, IsPositive, IsString, MaxLength } from "class-validator";

export class CreateCategoryDto implements ICategoryCreateDto {
  @ApiProperty({
    example: 'Office Furniture',
    description: 'Name of the category',
    required: true,
  })
  @IsString()
  @MaxLength(256)
  name: string;

//   @ApiProperty({
//     example: 1,
//     description: 'Organization ID (optional if category is global)',
//     required: true,
//   })
//   @IsNumber()
//   @IsPositive()
//   organizationId: number;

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
