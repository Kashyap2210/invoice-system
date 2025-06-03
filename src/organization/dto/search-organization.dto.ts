import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsPositive } from 'class-validator';
import { IOrganizationEntityFilterDto } from '../interfaces/organization.dtos.interface';

export class OrganizationSearchDto implements IOrganizationEntityFilterDto {
  @ApiProperty({
    name: 'id',
    type: Array<Number>,
    required: false,
    example: [1],
  })
  @IsOptional()
  @IsArray()
  @IsPositive({ each: true })
  id?: number[];
}
