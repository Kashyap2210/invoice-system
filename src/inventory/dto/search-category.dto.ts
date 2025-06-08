import { ApiProperty } from "@nestjs/swagger";
import { ICategoryEntityFilterDto } from "../interfaces/category.dto.interface";
import { IsArray, IsOptional, IsPositive } from "class-validator";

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
