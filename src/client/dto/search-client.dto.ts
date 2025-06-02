import { ApiProperty } from '@nestjs/swagger';
import { IClientEntityDilterDto } from '../interfaces/client.dto.interface';
import {
  IsArray,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class SearchClientDto implements IClientEntityDilterDto {
  @ApiProperty({
    name: 'id',
    type: [Number],
    required: false,
    example: [1, 2],
    description: 'List of client IDs to filter by',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];

  @ApiProperty({
    name: 'referenceClientId',
    type: [Number],
    required: false,
    example: [1001, 1002],
    description: 'List of reference client IDs to filter by',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  referenceClientId?: number[];

  @ApiProperty({
    name: 'zipCode',
    type: [String],
    required: false,
    example: ['94107', '10001'],
    description: 'List of zip codes to filter by',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  zipCode?: string[];
}
