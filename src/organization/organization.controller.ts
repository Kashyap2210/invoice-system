import {
  Body,
  Controller,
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
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { OrganizationSearchDto as SearchOrganizationDto } from './dto/search-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { IOrganizationEntity } from './interfaces/organization.entity.interface';
import { IOrganizationSearchResponse } from './interfaces/organization.response.interface';
import { OrganizationService } from './organization.service';
import { Roles, RolesGuard } from '@src/guards/role.guard';
import { UserRolesEnum } from '@src/user/enum/user.role.enum';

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
}
