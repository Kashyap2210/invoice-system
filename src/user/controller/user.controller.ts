import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '@src/decorators/currentUser.decorator';
import { fileMimeTypeFilter } from '@src/filters/file-mime-type.filter';
import { AuthGuard } from '@src/guards/auth.guard';
import { Roles, RolesGuard } from '@src/guards/role.guard';
import { SanitizeResponse } from '@src/helpers/interceptors/password.omit.interceptor';
import { IUserEntity, UserRolesEnum } from 'invoice-system-common';
import { CreateUserDto } from '../dto/create-user.dto';
import { SearchUserDto } from '../dto/search-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserService } from '../service/user.service';

@ApiTags('users')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiConsumes('multipart/form-data') // Important for Swagger
  @ApiBody({
    description: 'Create user with files for aadhar and pan',
    type: CreateUserDto,
  })
  @ApiOkResponse({ description: 'Get created user entity' })
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'aadharFile', maxCount: 1 },
        { name: 'panFile', maxCount: 1 },
      ],
      { fileFilter: fileMimeTypeFilter },
    ),
  )
  async createUser(
    @Body() dto: CreateUserDto,
    @UploadedFiles()
    files: {
      aadharFile?: Express.Multer.File[];
      panFile?: Express.Multer.File[];
    },
    @CurrentUser() currentUser: IUserEntity,
  ) {
    dto.aadharFile = files.aadharFile ? files.aadharFile[0] : undefined;
    dto.panFile = files.panFile ? files.panFile[0] : undefined;

    return this.userService.create(dto, currentUser);
  }

  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('access-token')
  @ApiBody({
    type: UpdateUserDto,
    description: 'Update user entity with request body of type IUserUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated user entity with type IUserEntity',
  })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'aadharFile', maxCount: 1 },
        { name: 'panFile', maxCount: 1 },
      ],
      { fileFilter: fileMimeTypeFilter },
    ),
  )
  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRolesEnum.OWNER, UserRolesEnum.TOAA)
  @SanitizeResponse(['password'])
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() currentUser: IUserEntity,
    @UploadedFiles()
    files: {
      aadharFile?: Express.Multer.File[];
      panFile?: Express.Multer.File[];
    },
  ) {
    dto.aadharFile = files.aadharFile ? files.aadharFile[0] : undefined;
    dto.panFile = files.panFile ? files.panFile[0] : undefined;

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
