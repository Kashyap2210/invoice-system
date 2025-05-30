import { ApiProperty } from '@nestjs/swagger';
import { IOrganizationEntity } from '../interfaces/organization.entity.interface';
import { IsString, MaxLength } from 'class-validator';
import { IOrganizationCreateDto } from '../interfaces/organization.dtos.interface';

export class CreateOrganizationDto implements IOrganizationCreateDto {
  @ApiProperty({
    example: 'Tech Corp',
    description: 'Name of the organization',
  })
  @IsString()
  @MaxLength(512)
  name: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({
    example: 'John Doe',
    description: 'Name of the responsible person',
  })
  responsiblePersonName: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty({ example: '+1234567890', description: 'Contact phone number' })
  contactNo: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({
    example: 'contact@techcorp.com',
    description: 'Email address',
  })
  email: string;

  @IsString()
  @MaxLength(512)
  @ApiProperty({ example: '123 Tech Street', description: 'Street address' })
  address: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({ example: 'San Francisco', description: 'City' })
  city: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty({ example: '94107', description: 'Zip code or postal code' })
  zipcode: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({ example: 'California', description: 'State or province' })
  state: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty({ example: 'USA', description: 'Country' })
  country: string;
}
