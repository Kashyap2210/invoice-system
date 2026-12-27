import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '@src/decorators/currentUser.decorator';
import { AuthGuard } from '@src/guards/auth.guard';
import {
  EntityType,
  IEntityFilterData,
  ISearchV2Response,
  IUserEntity,
} from 'invoice-system-common';
import { EntitySearchDto } from '../dtos/entity-search.dto';
import { RegistryService } from '../registry.service';
import {
  EntitySearchRequestExample,
  EntitySearchResponseExample,
} from '../swagger/entity-search.examples';

@ApiTags('global-search')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard)
@Controller('entity')
export class EntityController {
  constructor(private readonly registryService: RegistryService) {}

  @Post('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generic entity search' })
  @ApiBody({
    description:
      'Primary entity name + optional filter/projection/relation config',
    examples: {
      billingWithRelations: {
        summary: 'Fetch billings with related client and line items',
        value: EntitySearchRequestExample,
      },
    },
  })
  @ApiOkResponse({
    description:
      'Keys are EntityList values, values are arrays of that entity records',
    examples: {
      billingWithRelations: {
        summary: 'Billings with side-loaded client and line items',
        value: EntitySearchResponseExample,
      },
    },
  })
  async search(
    @Body() dto: EntitySearchDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<ISearchV2Response> {
    const service = this.registryService.get(dto.name);

    if (!service) {
      throw new BadRequestException({
        key: 'name',
        message: `No service registered for entity "${dto.name}". Ensure the value is a valid EntityList member.`,
      });
    }

    const filter = dto.filter as IEntityFilterData<EntityType<typeof dto.name>>;

    const result = await service.searchV2(filter, currentUser);
    console.log("result", result)
    return result
  }
}
