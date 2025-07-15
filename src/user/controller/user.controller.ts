import {
  Body,
  Controller,
  Delete,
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
import { SanitizeResponse } from '@src/helpers/interceptors/password.omit.interceptor';
import { CreateUserDto } from '../dto/create-user.dto';
import { SearchUserDto } from '../dto/search-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { IUserEntity } from '../interfaces/user.entity.interface';
import { UserService } from '../service/user.service';
import { Roles, RolesGuard } from '@src/guards/role.guard';
import { UserRolesEnum } from '../enum/user.role.enum';

@ApiTags('users')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiBody({
    type: CreateUserDto,
    description: 'Create user entity with request body of type IUserCreateDto',
  })
  @ApiOkResponse({
    description: 'Get created user entity with type IUserEntity',
  })
  // @UseGuards(AuthGuard, RolesGuard)
  // @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  @SanitizeResponse(['password'])
  async createUser(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  @ApiBearerAuth('access-token')
  @ApiBody({
    type: UpdateUserDto,
    description: 'Update user entity with request body of type IUserUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated user entity with type IUserEntity',
  })
  @SanitizeResponse(['password'])
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() currentUser: IUserEntity,
  ) {
    return this.userService.updateUserById(currentUser, +id, dto);
  }

  @Post('search')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchUserDto,
    description:
      'Search user entities with request body of type IUserEntityFilterDto',
  })
  @ApiOkResponse({
    description: 'Get searched user entity with type IUserEntity',
  })
  @SanitizeResponse(['password'])
  async searchUsers(
    @Body() dto: SearchUserDto,
    @CurrentUser() currentUser: IUserEntity,
  ) {
    return this.userService.getUsersByFilter(dto, currentUser);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description:
      'Get delete result as a boolean.True if client is deleted, False if not.',
  })
  async deleteUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserEntity,
  ) {
    return this.userService.deleteUser(currentUser, +id);
  }
}
