import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';
import { IInventoryUpdateDto } from '../interfaces/inventory.dto.interface';

export class UpdateInventoryDto implements IInventoryUpdateDto {
  @ApiProperty({
    example: 'Office Chair',
    description: 'Updated name of the inventory item',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(256)
  name?: string;

  @ApiProperty({
    example: 2,
    description: 'Updated category ID',
    required: false,
  })
  @IsOptional()
  @IsPositive()
  categoryId?: number;

  @ApiProperty({
    example: 'Updated description',
    description: 'Updated description of the inventory item',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;

  // @ApiProperty({
  //   example: 1,
  //   description: 'Updated organization ID',
  //   required: false,
  // })
  // @IsOptional()
  // @IsPositive()
  organizationId?: number;
}
