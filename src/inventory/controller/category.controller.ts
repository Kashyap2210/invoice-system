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
import { ICategoryEntity, IUserEntity } from 'invoice-system-common';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { SearchCategoryDto } from '../dto/search-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryService } from '../services/category.service';

@ApiTags('category')
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: CreateCategoryDto,
    description:
      'Create category entity with request body of type ICategoryCreateDto',
  })
  @ApiOkResponse({
    description: 'Get created category entity with type ICategoryEntity',
  })
  createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<ICategoryEntity> {
    return this.categoryService.createCategoryEntity(
      currentUser,
      createCategoryDto,
    );
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: UpdateCategoryDto,
    description:
      'Update category entity with request body of type ICategoryUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated category entity with type ICategoryEntity',
  })
  updateCategory(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<ICategoryEntity> {
    return this.categoryService.updateCategory(
      currentUser,
      +id,
      updateCategoryDto,
    );
  }

  @Post('search')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchCategoryDto,
    description:
      'Search categories with request body of type ICategoryEntityFilterDto',
  })
  @ApiOkResponse({
    description:
      'Get category entities matching filter of type ICategoryEntity',
  })
  searchCategory(
    @Body() searchDto: SearchCategoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<ICategoryEntity[]> {
    return this.categoryService.getByFilter(currentUser, searchDto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description: 'Returns true if category is deleted successfully.',
  })
  deleteCategory(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<boolean> {
    return this.categoryService.deleteCategoryById(currentUser, +id);
  }
}
