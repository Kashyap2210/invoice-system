import { BadRequestException, Injectable } from '@nestjs/common';
import { IClientEntity } from '@src/client/interfaces/client.entity.interface';
import { ClientService } from '@src/client/services/client.service';
import { DocumentService } from '@src/document/services/document.service';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import * as path from 'path';
import * as fs from 'fs/promises';
import { EntityManager } from 'typeorm';
import { CreateBillingDto } from '../dto/create-billing.dto';
import { SearchBillingDto } from '../dto/search-billing.dto';
import { UpdateBillingDto } from '../dto/update-billing.dto';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';
import { BillingStatusEnum } from '../enums/billing.status.enum';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import {
  IBillingResponse,
  IBillingSearchResponse,
} from '../interfaces/billing.entity.response';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingCreateTransaction } from '../transactions/billing.create.transaction';
import { BillingUpdateTransaction } from '../transactions/billing.update.transaction';
import { IBillingCreateTransactionInput } from '../transactions/interface/billing-create.transaction.interface';
import { IBillingUpdateTransactionInput } from '../transactions/interface/billing-update.transaction.interface';
import { BillingLineItemService } from './billing-line-item.service';

@Injectable()
export class BillingService {
  constructor(
    private readonly billingRepository: BillingRepository,
    private readonly clientService: ClientService,
    private readonly billingLineItemService: BillingLineItemService,
    private readonly billingCreateTransaction: BillingCreateTransaction,
    private readonly billingUpdateTransaction: BillingUpdateTransaction,
    private readonly documentService: DocumentService,
  ) {}

  async createBillingEntity(
    currentUser: IUserEntity,
    dto: CreateBillingDto,
    entityManager?: EntityManager,
  ): Promise<IBillingResponse> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }

    // await this.validateCreateDto(currentUser, dto, entityManager);

    const completeDto: CreateBillingDto = {
      ...dto,
      organizationId: currentUser.organizationId,
      // invoiceNo: '1',
      // invoiceUrl: 'www.whatsapp.com',
    };

    // const templateData = {
    //   items: [
    //     { quantity: 15, description: 'Office Chairs', rate: 600, amount: 9000 },
    //     {
    //       quantity: 10,
    //       description: 'Wooden Desks',
    //       rate: 1200,
    //       amount: 12000,
    //     },
    //     { quantity: 5, description: 'Bookshelves', rate: 850, amount: 4250 },
    //     {
    //       quantity: 8,
    //       description: 'Filing Cabinets',
    //       rate: 950,
    //       amount: 7600,
    //     },
    //     {
    //       quantity: 20,
    //       description: 'Visitor Chairs',
    //       rate: 400,
    //       amount: 8000,
    //     },
    //     {
    //       quantity: 2,
    //       description: 'Conference Tables',
    //       rate: 5000,
    //       amount: 10000,
    //     },
    //   ],
    //   total: 50850,
    // };

    // const templateName = 'royal-steel-furniture.template.html';
    // // const templateName = 'invoice.html';

    // const buffer = await this.documentService.generatePdfDocument(
    //   templateData,
    //   templateName,
    // );
    // console.log('buffer', buffer);

    if (completeDto.discount && completeDto.discount > 0) {
      completeDto.netBillingAmount =
        (completeDto.totalAmount * completeDto.discount) / 100;
    } else {
      completeDto.netBillingAmount = completeDto.totalAmount;
    }

    console.log('completeDto', completeDto);

    // const downloadDir = path.join(process.cwd(), 'downloads');
    // const fileName = `invoice-2.pdf`;
    // const filePath = path.join(downloadDir, fileName);

    // console.log('Download directory:', downloadDir);
    // console.log('PDF path:', filePath);

    // try {
    //   await fs.mkdir(downloadDir, { recursive: true });
    //   await fs.writeFile(filePath, buffer);
    //   console.log('PDF saved to:', filePath);
    // } catch (err) {
    //   console.error('Error saving PDF:', err);
    // }

    const data: IBillingCreateTransactionInput = {
      currentUser,
      dto: completeDto,
    };

    return this.billingCreateTransaction.run(data);
  }

  async updateBillingById(
    currentUser: IUserEntity,
    id: number,
    dto: UpdateBillingDto,
    entityManager?: EntityManager,
  ): Promise<IBillingResponse> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }

    const [existingBilling]: IBillingEntity[] =
      await this.billingRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    const existingBillingLineItemIdEntityMap: Map<
      number,
      IBillingLineItemEntity
    > = await this.validateUpdateLineItems(currentUser, dto, entityManager);

    const data: IBillingUpdateTransactionInput = {
      id,
      currentUser,
      dto,
      currentEntity: existingBilling,
      billingLineItemsIdEntityMap: existingBillingLineItemIdEntityMap,
    };

    return this.billingUpdateTransaction.run(data);
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: SearchBillingDto,
    entityManager?: EntityManager,
  ): Promise<IBillingSearchResponse> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }
    const billingEntity: IBillingEntity[] =
      await this.billingRepository.getByFilter(filters, entityManager);

    const billingLineItemEntity: IBillingLineItemEntity[] =
      await this.billingLineItemService.searchBillingLineItems(
        currentUser,
        {
          billId: billingEntity.map((entity) => entity.id),
        },
        entityManager,
      );

    const billingLineItemBillIdEntityMap: Map<
      number,
      IBillingLineItemEntity[]
    > = new Map();
    for (const item of billingLineItemEntity) {
      const existingBillingLineItem = billingLineItemBillIdEntityMap.get(
        item.billId,
      );
      if (existingBillingLineItem) {
        existingBillingLineItem.push(item);
      } else {
        billingLineItemBillIdEntityMap.set(item.billId, [item]);
      }
    }

    const response: IBillingSearchResponse = billingEntity.map((entity) => ({
      billingEntity: entity,
      billingLineItems: billingLineItemBillIdEntityMap.get(entity.id) ?? [],
    }));

    return response;
  }

  private async validateCreateDto(
    currentUser: IUserEntity,
    dto: CreateBillingDto,
    entityManager: EntityManager | undefined,
  ) {
    const [existingClientEntity]: IClientEntity[] =
      await this.clientService.validatePresence(
        currentUser,
        'id',
        [dto.clientId],
        entityManager,
      );

    // validation for existing bill of client within the date range
    const existingBillingsForClient = await this.billingRepository.getByFilter(
      {
        clientId: [dto.clientId],
      },
      entityManager,
    );
    if (existingBillingsForClient && existingBillingsForClient.length > 0) {
      for (const billing of existingBillingsForClient) {
        if (
          billing.startDate > dto.startDate &&
          billing.endDate < dto.endDate &&
          billing.status !== BillingStatusEnum.SETTLED
        ) {
          throw new BadRequestException({
            key: 'clientId',
            message: `Invoice already exists for client: ${existingClientEntity.name} between dates ${dto.startDate} & ${dto.endDate}.`,
          });
        }
      }
    }

    if (dto.discount > 100) {
      throw new BadRequestException({
        key: 'discount',
        amount: 'Discount cannot be greater than 100%',
      });
    }
  }

  async validatePresence(
    currentUser: IUserEntity,
    propertyName: string,
    propertyValue: any[],
    entityManager?: EntityManager,
  ): Promise<IBillingEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    return this.billingRepository.validatePresence(
      propertyName,
      propertyValue,
      propertyName,
      entityManager,
    );
  }

  async validateUpdateLineItems(
    currentUser: IUserEntity,
    dto: UpdateBillingDto,
    entityManager?: EntityManager,
  ): Promise<Map<number, IBillingLineItemEntity>> {
    const dtoLineItemsToValidate = dto.lineItems.filter(
      (item) =>
        item.action === BillingLineItemsActionEnum.UPDATE ||
        item.action === BillingLineItemsActionEnum.DELETE,
    );

    const existingLineItemEntity =
      await this.billingLineItemService.searchBillingLineItems(
        currentUser,
        {
          id: dtoLineItemsToValidate.map((item) => item.id),
        },
        entityManager,
      );

    const lineItemIdsFromDto = dtoLineItemsToValidate.map((item) => item.id);
    const existingLineItemEntityIds = existingLineItemEntity.map(
      (item) => item.id,
    );

    for (const id of lineItemIdsFromDto) {
      if (!existingLineItemEntityIds.includes(id)) {
        throw new BadRequestException({
          key: 'lineItem',
          message: `Line item with id :${id} does not exists.`,
        });
      }
    }

    const existingLineItemIdEntityMap: Map<number, IBillingLineItemEntity> =
      new Map();
    for (const item of existingLineItemEntity) {
      existingLineItemIdEntityMap.set(item.id, item);
    }

    return existingLineItemIdEntityMap;
  }
}
