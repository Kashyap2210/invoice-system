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
import { IClientEntity, IUserEntity } from 'invoice-system-common';
import { CreateClientDto } from '../dto/create-client.dto';
import { SearchClientDto } from '../dto/search-client.dto';
import { ClientUpdateDto } from '../dto/update-client.dto';
import { ClientService } from '../services/client.service';

@ApiTags('client')
@Controller('client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: CreateClientDto,
    description:
      'Create client entity with request body of type ICreateClientDto',
  })
  @ApiOkResponse({
    description: 'Get created client entity with type IClientEntity',
  })
  createClient(
    @Body() createClientDto: CreateClientDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IClientEntity> {
    return this.clientService.createClientEntity(currentUser, createClientDto);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: ClientUpdateDto,
    description:
      'Update client entity with request body of type IClientUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated client entity with type IClientEntity',
  })
  updateClient(
    @Param('id') id: string,
    @Body() updateClientDto: ClientUpdateDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IClientEntity> {
    return this.clientService.updateClientById(
      currentUser,
      +id,
      updateClientDto,
    );
  }

  @Post('search')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchClientDto,
    description:
      'Search client entities with request body of type IClientEntityFilterDto',
  })
  @ApiOkResponse({
    description: 'Get search client entities with type IClientEntity',
  })
  async searchClient(
    @Body() searchDto: SearchClientDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IClientEntity[]> {
    return this.clientService.searchByFilter(currentUser, searchDto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description:
      'Get delete result as a boolean.True if client is deleted, False if not.',
  })
  remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<boolean> {
    return this.clientService.deleteClientById(currentUser, +id);
  }
}
