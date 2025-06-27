import { ApiProperty } from '@nestjs/swagger';
import { IsPositive, IsString, MaxLength } from 'class-validator';
import { IInventoryCreateDto } from '../interfaces/inventory.dto.interface';

export class CreateInventoryDto implements IInventoryCreateDto {
  @ApiProperty({
    example: 'Office Chair',
    description: 'Name of the inventory item',
    required: true,
  })
  @IsString()
  @MaxLength(256)
  name: string;

  @ApiProperty({
    example: 2,
    description: 'Category ID to which this inventory belongs',
    required: true,
  })
  @IsPositive()
  categoryId: number;

  @ApiProperty({
    example: 'Ergonomic office chair with lumbar support',
    description: 'Description of the inventory item',
    required: true,
  })
  @IsString()
  @MaxLength(512)
  description: string;

  // @ApiProperty({
  //   example: 1,
  //   description: 'Organization ID that owns the inventory',
  //   required: true,
  // })
  // @IsPositive()
  organizationId: number;
}
