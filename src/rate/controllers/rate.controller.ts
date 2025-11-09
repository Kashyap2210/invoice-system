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
import { IRateEntity, IUserEntity } from 'invoice-system-common';
import { CreateRateDto } from '../dto/create-rate.dto';
import { SearchRateDto } from '../dto/search-rate.dto';
import { UpdateRateDto } from '../dto/update-rate.dto';
import { RateService } from '../services/rate.service';

@ApiTags('rate')
@Controller('rate')
export class RateController {
  constructor(private readonly rateService: RateService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: CreateRateDto,
    description: 'Create rate entity with request body of type IRateCreateDto',
  })
  @ApiOkResponse({
    description: 'Get created rate entity with type IRateEntity',
  })
  createRate(
    @Body() createRateDto: CreateRateDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IRateEntity> {
    return this.rateService.createRateEntity(currentUser, createRateDto);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: UpdateRateDto,
    description: 'Update rate entity with request body of type IRateUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated rate entity with type IRateEntity',
  })
  updateRate(
    @Param('id') id: string,
    @Body() updateRateDto: UpdateRateDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IRateEntity> {
    return this.rateService.updateRateById(currentUser, +id, updateRateDto);
  }

  @Post('search')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchRateDto,
    description:
      'Search rate entities with request body of type IRateEntityFilterDto',
  })
  @ApiOkResponse({
    description: 'Get search rate entities with type IRateEntity[]',
  })
  searchRates(
    @Body() searchDto: SearchRateDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IRateEntity[]> {
    return this.rateService.searchByFilter(currentUser, searchDto);
  }

  @Delete(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    description:
      'Get delete result as a boolean. True if rate is deleted, False if not.',
  })
  deleteRate(
    @Param('id') id: string,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<boolean> {
    return this.rateService.deleteRateByIds(currentUser, [+id]);
  }
}
