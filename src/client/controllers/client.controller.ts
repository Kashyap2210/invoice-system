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
import { AuthGuard } from '@src/guards/auth.guard';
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
  createClient(@Body() createClientDto: CreateClientDto) {
    return this.clientService.createClientEntity(createClientDto);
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
  ) {
    return this.clientService.updateClientById(+id, updateClientDto);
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
  async searchClient(@Body() searchDto: SearchClientDto) {
    return this.clientService.searchByFilter(searchDto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description:
      'Get delete result as a boolean.True if client is deleted, False if not.',
  })
  remove(@Param('id') id: string) {
    return this.clientService.deleteClientById(+id);
  }
}
