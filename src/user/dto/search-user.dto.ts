import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsPositive } from 'class-validator';
import { IUserEntityFilterDto } from '../interfaces/user.dto.interface';

export class SearchUserDto implements IUserEntityFilterDto {
  @ApiProperty({
    name: 'id',
    type: [Number],
    required: false,
    example: [1, 2],
    description: 'Filter by user IDs',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];

  @ApiProperty({
    name: 'organizationId',
    type: [Number],
    required: false,
    example: [10],
    description: 'Filter by organization IDs',
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  organizationId?: number[];
}
