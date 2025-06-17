import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Res,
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
import { Response } from 'express';
import { CreateBillingDto } from '../dto/create-billing.dto';
import { SearchBillingDto } from '../dto/search-billing.dto';
import { UpdateBillingDto } from '../dto/update-billing.dto';
import {
  IBillingResponse,
  IBillingSearchResponse,
} from '../interfaces/billing.entity.response';
import { BillingService } from '../services/billing.service';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post()
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: CreateBillingDto,
    description:
      'Create billing entity with request body of type IBillingCreateDto',
  })
  @ApiOkResponse({
    description: 'Get created billing entity with type IBillingResponse',
  })
  async createBilling(
    @Body() createBillingDto: CreateBillingDto,
    @CurrentUser() currentUser: IUserEntity,
    @Res() res: Response,
    // ): Promise<IBillingResponse> {
  ): Promise<any> {
    const pdfBuffer = await this.billingService.createBillingEntity(
      currentUser,
      createBillingDto,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.send(pdfBuffer);
  }

  @Patch(':id')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: UpdateBillingDto,
    description:
      'Update billing entity with request body of type IBillingUpdateDto',
  })
  @ApiOkResponse({
    description: 'Get updated billing entity with type IBillingResponse',
  })
  updateBilling(
    @Param('id') id: string,
    @Body() updateBillingDto: UpdateBillingDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IBillingResponse> {
    return this.billingService.updateBillingById(
      currentUser,
      +id,
      updateBillingDto,
    );
  }

  @Post('search')
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard)
  @ApiBody({
    type: SearchBillingDto,
    description:
      'Search billing entities with request body of type IBillingEntityFilterDto',
  })
  @ApiOkResponse({
    description: 'Get search billing entities with type IBillingEntity[]',
  })
  async searchBillings(
    @Body() searchDto: SearchBillingDto,
    @CurrentUser() currentUser: IUserEntity,
  ): Promise<IBillingSearchResponse> {
    return this.billingService.searchByFilter(currentUser, searchDto);
  }

  // @Delete(':id')
  // @ApiBearerAuth('access-token')
  // @UseGuards(AuthGuard)
  // @ApiOkResponse({
  //   description:
  //     'Get delete result as a boolean. True if billing is deleted, False if not.',
  // })
  // deleteBilling(@Param('id') id: string, @CurrentUser() currentUser: IUserEntity) {
  //   return this.billingService.deleteBillingById(currentUser, +id);
  // }
}
