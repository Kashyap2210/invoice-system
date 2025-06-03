import { Body, Controller, Delete, Param, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from '../dto/create-user.dto';
import { SearchUserDto } from '../dto/search-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserService } from '../service/user.service';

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
  async createUser(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  @Patch(':id')
  @ApiBody({
    type: UpdateUserDto,
    description: 'Update user entity with request body of type IUserUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated user entity with type IUserEntity',
  })
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.userService.updateUserById(+id, dto);
  }

  @Post('search')
  @ApiBody({
    type: SearchUserDto,
    description:
      'Search user entities with request body of type IUserEntityFilterDto',
  })
  @ApiOkResponse({
    description: 'Get searched user entity with type IUserEntity',
  })
  async searchUsers(@Body() dto: SearchUserDto) {
    return this.userService.getUsersByFilter(dto);
  }

  @Delete(':id')
  @ApiOkResponse({
    description:
      'Get delete result as a boolean.True if client is deleted, False if not.',
  })
  async deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(+id);
  }
}
