import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsOptional, IsPositive } from "class-validator";
import { IRateEntityFilterDto } from "../interfaces/rate.dto.interface";

export class SearchRateDto implements IRateEntityFilterDto {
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
    name: 'inventoryId',
    type: [Number],
    required: false,
    example: [1],
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  inventoryId?: number[];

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
