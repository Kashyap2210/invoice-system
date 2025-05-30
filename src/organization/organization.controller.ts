import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse } from '@nestjs/swagger';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { OrganizationSearchDto as SearchOrganizationDto } from './dto/search-organization.dto';
import { IOrganizationEntity } from './interfaces/organization.entity.interface';
import { OrganizationService } from './organization.service';

@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
  @ApiBody({
    type: CreateOrganizationDto,
    description:
      'Create organization entity with request body of type ICreateOrganizationDto',
  })
  @ApiOkResponse({
    description:
      'Get created organization entity with type IOrganizationEntity',
  })
  async create(
    @Body() createOrganizationDto: CreateOrganizationDto,
  ): Promise<IOrganizationEntity> {
    return this.organizationService.create(createOrganizationDto);
  }

  @Post('search')
  @ApiBody({
    type: CreateOrganizationDto,
    description:
      'Search organization entity with request body of type IOrganizationEntityFilterDto',
  })
  @ApiOkResponse({
    description:
      'Get searched organization entity with type IOrganizationEntity[]',
  })
  async search(@Body() searchOrganizationDto: SearchOrganizationDto) {
    return this.organizationService.search(searchOrganizationDto);
  }
}
