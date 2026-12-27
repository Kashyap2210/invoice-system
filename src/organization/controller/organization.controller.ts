import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '@src/decorators/currentUser.decorator';
import { AuthGuard } from '@src/guards/auth.guard';
import { Roles, RolesGuard } from '@src/guards/role.guard';
import {
  IOrganizationEntity,
  IOrganizationSearchResponse,
  IUserEntity,
  UserRolesEnum,
} from 'invoice-system-common';
import { CreateOrganizationDto } from '../dto/create-organization.dto';
import { OrganizationSearchDto as SearchOrganizationDto } from '../dto/search-organization.dto';
import { UpdateOrganizationDto } from '../dto/update-organization.dto';
import { OrganizationService } from '../service/organization.service';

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
    return this.organizationService.createOrganization(createOrganizationDto);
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
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  async update(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IOrganizationEntity> {
    return this.organizationService.updateById(
      +id,
      currentUser,
      updateOrganizationDto,
    );
  }

  @Post('search')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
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

  /** Public, minimal status probe used by the approval-pending screen. */
  @Get(':id/status')
  async getStatus(
    @Param('id') id: string,
  ): Promise<{ id: number; status: IOrganizationEntity['status'] }> {
    const [organization] = await this.organizationService.getByFilter({
      id: [+id],
    });
    if (!organization) throw new NotFoundException('Organization not found');
    return { id: organization.id, status: organization.status };
  }
}
