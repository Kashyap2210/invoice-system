import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { OrganizationSearchDto as SearchOrganizationDto } from './dto/search-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { IOrganizationEntity } from './interfaces/organization.entity.interface';
import { IOrganizationSearchResponse } from './interfaces/organization.response.interface';
import { OrganizationService } from './organization.service';

@ApiTags('organization')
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

  @Patch(':id')
  @ApiBody({
    type: UpdateOrganizationDto,
    description:
      'Update organization entity with request body of type IUpdateOrganizationDto',
  })
  @ApiOkResponse({
    description:
      'Get updated organization entity with type IOrganizationEntity',
  })
  async update(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
  ): Promise<IOrganizationEntity> {
    return this.organizationService.updateById(+id, updateOrganizationDto);
  }

  @Post('search')
  @ApiBody({
    type: SearchOrganizationDto,
    description:
      'Search organization entity with request body of type IOrganizationEntityFilterDto',
  })
  @ApiOkResponse({
    description:
      'Get searched organization entity with type IOrganizationEntity[]',
  })
  async search(
    @Body() searchOrganizationDto: SearchOrganizationDto,
  ): Promise<IOrganizationSearchResponse[]> {
    return this.organizationService.search(searchOrganizationDto);
  }
}
