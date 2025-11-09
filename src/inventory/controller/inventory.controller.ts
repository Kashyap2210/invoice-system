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
import { IInventoryEntity, IUserEntity } from 'invoice-system-common';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import { SearchInventoryDto } from '../dto/search-inventory.dto';
import { UpdateInventoryDto } from '../dto/update-inventory.dto';
import { InventoryService } from '../services/inventory.service';

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: CreateInventoryDto,
    description: 'Create inventory item',
  })
  @ApiOkResponse({
    description: 'Returns the created inventory item',
  })
  create(
    @Body() createInventoryDto: CreateInventoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IInventoryEntity> {
    return this.inventoryService.createInventory(
      currentUser,
      createInventoryDto,
    );
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: UpdateInventoryDto,
    description: 'Update inventory item by ID',
  })
  @ApiOkResponse({
    description: 'Returns the updated inventory item',
  })
  update(
    @Param('id') id: string,
    @Body() updateInventoryDto: UpdateInventoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IInventoryEntity> {
    return this.inventoryService.updateInventoryById(
      currentUser,
      +id,
      updateInventoryDto,
    );
  }

  @Post('search')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchInventoryDto,
    description: 'Filter inventory items using search criteria',
  })
  @ApiOkResponse({
    description: 'Returns filtered inventory items',
  })
  search(
    @Body() filterDto: SearchInventoryDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IInventoryEntity[]> {
    return this.inventoryService.getInventoryByFilter(currentUser, filterDto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description: 'Returns true if inventory item was deleted',
  })
  remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<boolean> {
    return this.inventoryService.deleteInventoryById(currentUser, +id);
  }
}
