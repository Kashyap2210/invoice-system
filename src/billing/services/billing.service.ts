import { BadRequestException, Injectable } from '@nestjs/common';
import { ClientService } from '@src/client/services/client.service';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { OrganizationService } from '@src/organization/service/organization.service';
import { BaseService, IEntityConfig } from '@src/shared/base.service';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import {
  areDecimalNumbersWithinTolerance,
  BillingLineItemCreateModel,
  BillingLineItemEntityModel,
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  BillingStatusEnum,
  EntityList,
  EntityType,
  getDecimalNoUptoNPlaces,
  IBillingEntity,
  IBillingLineItemCreateDto,
  IBillingLineItemEntity,
  IBillingLineItemUpdateDto,
  IBillingResponse,
  IBillingSearchResponse,
  IClientEntity,
  IEntityFilterData,
  IOrganizationEntity,
  ISearchV2Response,
  IUserEntity,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { CreateBillingDto } from '../dto/create-billing.dto';
import { SearchBillingDto } from '../dto/search-billing.dto';
import { UpdateBillingDto } from '../dto/update-billing.dto';
import billingFlow from '../flow/billing.flow';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingCreateTransaction } from '../transactions/billing.create.transaction';
import { BillingUpdateTransaction } from '../transactions/billing.update.transaction';
import { IBillingCreateTransactionInput } from '../transactions/interface/billing-create.transaction.interface';
import { IBillingUpdateTransactionInput } from '../transactions/interface/billing-update.transaction.interface';
import { BillingLineItemService } from './billing-line-item.service';

@Injectable()
export class BillingService extends BaseService<EntityList.BILLING> {
  private get services() {
    return this.getServicesFromRegistry([
      EntityList.CLIENT,
      EntityList.BILLING_LINE_ITEM,
      EntityList.ORGANIZATION,
    ]);
  }

  constructor(
    private readonly billingRepository: BillingRepository,
    private readonly billingCreateTransaction: BillingCreateTransaction,
    private readonly billingUpdateTransaction: BillingUpdateTransaction,
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,
  ) {
    super(EntityList.BILLING);
  }

  private get clientService() {
    return this.services.get(EntityList.CLIENT) as ClientService;
  }

  private get billingLineItemService() {
    return this.services.get(
      EntityList.BILLING_LINE_ITEM,
    ) as BillingLineItemService;
  }

  private get organizationService() {
    return this.services.get(EntityList.ORGANIZATION) as OrganizationService;
  }

  getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<EntityList.BILLING>> {
    return this.billingRepository;
  }

  getEntityConfig(): IEntityConfig<EntityType<EntityList.BILLING>> {
    return {
      [EntityList.CLIENT]: {
        mappingProperties: ['clientId', 'referenceClientId'],
        searchProperty: 'id',
      },
      [EntityList.BILLING_LINE_ITEM]: {
        mappingProperties: ['id'],
        searchProperty: 'billId',
      },
      [EntityList.ORGANIZATION]: {
        mappingProperties: ['organizationId'],
        searchProperty: 'id',
      },
      [EntityList.INVOICE_SEQUENCE_ENTITY]: {
        mappingProperties: ['id'],
        searchProperty: 'billingId',
      },
      [EntityList.USER]: {
        mappingProperties: ['createdBy', 'updatedBy'],
        searchProperty: 'id',
      },
    };
  }

  async searchV2(
    filter: IEntityFilterData<EntityType<EntityList.BILLING>>,
    currentUser: IUserEntity,
    entityManager?: EntityManager,
    skipCache: boolean = false,
  ): Promise<ISearchV2Response> {
    const response = await super.searchV2(
      filter,
      currentUser,
      entityManager,
      skipCache,
    );

    const billings = response[EntityList.BILLING] as
      | IBillingEntity[]
      | undefined;
    if (billings?.length) {
      response[EntityList.BILLING] = (await Promise.all(
        billings.map(async (bill) => ({
          ...bill,
          invoiceUrl: bill.invoiceUrl
            ? await this.supabaseService.getSignedUrl(bill.invoiceUrl, 60 * 600)
            : '',
        })),
      )) as ISearchV2Response[EntityList.BILLING];
    }

    return response;
  }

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

    const clientEntity = await this.validateCreateDto(
      currentUser,
      dto,
      entityManager,
    );

    const organizationEntity = await this.getCurrentUserOrgDetails(
      currentUser,
      entityManager,
    );

    const completeDto: CreateBillingDto = {
      ...dto,
      organizationId: currentUser.organizationId,
    };

    if (completeDto.discount && completeDto.discount > 0) {
      completeDto.netBillingAmount =
        (completeDto.totalAmount * completeDto.discount) / 100;
    } else {
      completeDto.netBillingAmount = completeDto.totalAmount;
    }

    const data: IBillingCreateTransactionInput = {
      currentUser,
      dto: completeDto,
      clientEntity,
      organizationEntity,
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

    dto['status'] = billingFlow[dto.action].return();

    //validate update dto details
    const { lineItemsToCreate, lineItemsToUpdate, clientEntity } =
      await this.validateUpdateDtoDetails(
        dto,
        existingBilling,
        currentUser,
        id,
        entityManager,
      );

    const organizationEntity = await this.getCurrentUserOrgDetails(
      currentUser,
      entityManager,
    );

    const data: IBillingUpdateTransactionInput = {
      id,
      currentUser,
      dto,
      currentEntity: existingBilling,
      billingLineItemsToCreate: lineItemsToCreate,
      billingLineItemsToUpdate: lineItemsToUpdate,
      clientEntity,
      organizationEntity,
    };
    try {
      const billingUpdateTransactionResponse =
        await this.billingUpdateTransaction.run(data);
      if (billingUpdateTransactionResponse) {
        const allUrls =
          billingUpdateTransactionResponse.billingEntity.invoiceUrl?.split(',');
        if (allUrls && allUrls.length > 1) {
          const urlToDelete = allUrls[0];
          await this.supabaseService.deleteExistingInvoice(
            urlToDelete.split('/')[1],
          );
        }
      }
      return billingUpdateTransactionResponse;
    } catch (error) {
      console.log('Error during billing update', error);
      throw new BadRequestException({
        key: error?.response?.key || 'update',
        message: error?.response?.message || 'Error during billing update.',
      });
    }
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: SearchBillingDto,
    entityManager?: EntityManager,
  ): Promise<IBillingSearchResponse> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to view billings.',
      });
    }
    let billingEntity: IBillingEntity[] =
      await this.billingRepository.getByFilter(
        { ...filters, organizationId: [currentUser.organizationId] },
        entityManager,
      );

    billingEntity = await Promise.all(
      billingEntity.map(async (bill) => ({
        ...bill,
        invoiceUrl: bill.invoiceUrl
          ? await this.supabaseService.getSignedUrl(bill.invoiceUrl, 60 * 600)
          : '',
      })),
    );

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

    return billingEntity.map((entity) => ({
      billingEntity: entity,
      billingLineItems: billingLineItemBillIdEntityMap.get(entity.id) ?? [],
    }));
  }

  async getCreatedBillingLineItemEntities(
    currentUser: IUserEntity,
    dto: CreateBillingDto,
    billingEntity: IBillingEntity,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity[]> {
    // console.log('dto.lineItems', dto.lineItems);

    const updatedItems = dto.lineItems.map((item) => {
      const itemModel = new BillingLineItemCreateModel(item);

      itemModel.calculateTenureValue(dto.billingRateTenure);
      const totalAmount = itemModel.calculateTotalAmount(dto.billingRateTenure);

      return {
        ...item,
        billId: billingEntity.id,
        tenureValue: itemModel.tenureValue,
        normalizedTenureInDays: itemModel.normalizedTenureInDays,
        totalAmount,
      };
    });

    // throw new Error('Error');
    const billingLineItems =
      await this.billingLineItemService.createBillingLineItemBulk(
        currentUser,
        updatedItems,
        billingEntity.id,
        dto.clientId,
        entityManager,
      );

    return billingLineItems;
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

  private async validateCreateDto(
    currentUser: IUserEntity,
    dto: CreateBillingDto,
    entityManager?: EntityManager,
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

    // validate net total billing amount as sum of the totalAmount of individual line-tems
    const billingNetTotalAmountWithOutDiscount = dto.totalAmount;
    const billingLineItemsTotalAmount = dto.lineItems.reduce(
      (acc, item) => acc + (item.totalAmount ?? 0),
      0,
    );
    if (
      !areDecimalNumbersWithinTolerance(
        getDecimalNoUptoNPlaces(billingNetTotalAmountWithOutDiscount),
        getDecimalNoUptoNPlaces(billingLineItemsTotalAmount),
      )
    ) {
      throw new BadRequestException({
        key: 'totalAmount',
        message: `Sum of individaul billing line - items not equal to the total billing amount before discount.`,
      });
    }

    return existingClientEntity;
  }

  private async validateUpdateDtoDetails(
    dto: UpdateBillingDto,
    existingBilling: IBillingEntity,
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ) {
    if (dto.invoiceNo && dto.invoiceNo !== existingBilling.invoiceNo) {
      throw new BadRequestException({
        key: 'invoiceNo',
        message: 'Invoice number once punched in cannot be changed.',
      });
    }

    const billingRateTenure =
      dto.billingRateTenure ?? existingBilling.billingRateTenure;

    // validate clientIds
    const clientId: number = dto.clientId ?? existingBilling.clientId;
    const clientEntity = await this.clientService.validatePresence(
      currentUser,
      'id',
      [clientId],
      entityManager,
    );
    if (dto.referenceClientId) {
      await this.clientService.validatePresence(
        currentUser,
        'id',
        [dto.referenceClientId],
        entityManager,
      );
    }

    const existingBillingLineItemEntity =
      await this.billingLineItemService.searchBillingLineItems(
        currentUser,
        { billId: [id] },
        entityManager,
      );

    const existingBillingLineItemsIdEntityMap = new Map<
      number,
      IBillingLineItemEntity
    >();
    for (const item of existingBillingLineItemEntity) {
      existingBillingLineItemsIdEntityMap.set(item.id, item);
    }

    const lineItemToDalete: IBillingLineItemUpdateDto[] = [];
    const updatedLineItems: IBillingLineItemEntity[] = [];
    const lineItemsToCreate: IBillingLineItemCreateDto[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      for (const item of dto.lineItems) {
        if (item.action === BillingLineItemsActionEnum.DELETE) {
          if (!item.id || !existingBillingLineItemsIdEntityMap.has(item.id)) {
            throw new BadRequestException({
              key: 'lineItem',
              message: `Line item with id: ${item.id} not found.`,
            });
          }
          lineItemToDalete.push(item);
          continue;
        }
        // if (item.action !== BillingLineItemsActionEnum.UNCHANGE) {
        if (item.id) {
          if (existingBillingLineItemsIdEntityMap.has(item.id)) {
            const existingLineItem = existingBillingLineItemsIdEntityMap.get(
              item.id,
            );
            if (!existingLineItem) {
              throw new BadRequestException({
                key: 'lineItem',
                message: `Line item with id: ${item.id} not found.`,
              });
            }

            const updatedLineItem: IBillingLineItemEntity = {
              ...existingLineItem,
              ...item,
            };
            this.validateLineItemFromUpdateDto(
              updatedLineItem,
              billingRateTenure,
            );
            updatedLineItems.push(updatedLineItem);
          }
        } else {
          // New line item
          if (!item.tenureValue) {
            throw new BadRequestException({
              key: 'tenureValue',
              message: `All billing line-items should have tenure values.`,
            });
          }
          const itemModel = new BillingLineItemCreateModel(
            item as IBillingLineItemCreateDto,
          );
          itemModel.calculateTenureValue(billingRateTenure);
          itemModel.calculateTotalAmount(billingRateTenure);

          lineItemsToCreate.push({
            ...item,
            tenureValue: itemModel.tenureValue,
            normalizedTenureInDays: itemModel.normalizedTenureInDays,
            totalAmount: itemModel.totalAmount,
          } as IBillingLineItemCreateDto);
        }
      }
    }

    if (dto.totalAmount) {
      // ✅ Total amount validation
      this.validateBillingUpdatedTotalAmount(
        updatedLineItems,
        lineItemsToCreate,
        lineItemToDalete,
        dto,
      );
    }

    return {
      lineItemsToCreate: lineItemsToCreate,
      lineItemsToUpdate: updatedLineItems,
      clientEntity: clientEntity[0],
    };
  }

  private validateBillingUpdatedTotalAmount(
    updatedLineItems: IBillingLineItemEntity[],
    lineItemsToCreate: IBillingLineItemCreateDto[],
    lineItemToDalete: IBillingLineItemUpdateDto[],
    dto: UpdateBillingDto,
  ) {
    if (dto.totalAmount) {
      const totalAmountFromUpdatedItems = getDecimalNoUptoNPlaces(
        updatedLineItems.reduce((sum, item) => {
          return sum + item.totalAmount;
        }, 0),
      );
      const totalAmountFromItemsToCreate = getDecimalNoUptoNPlaces(
        lineItemsToCreate.reduce((sum, item) => {
          return sum + item.totalAmount;
        }, 0),
      );
      let totalAmountFromItemsToDelete = 0;
      for (const item of lineItemToDalete) {
        if (!item.totalAmount) {
          throw new BadRequestException({
            key: 'totalAmount',
            message: `Total amount is required for line item id: ${item.id} to delete the item.`,
          });
        }
        totalAmountFromItemsToDelete += item.totalAmount;
      }

      const totalUpdatedBillingAmount =
        totalAmountFromUpdatedItems +
        totalAmountFromItemsToCreate -
        totalAmountFromItemsToDelete;

      if (
        !areDecimalNumbersWithinTolerance(
          getDecimalNoUptoNPlaces(totalUpdatedBillingAmount),
          getDecimalNoUptoNPlaces(dto.totalAmount),
        )
      ) {
        console.log(
          'getDecimalNoUptoNPlaces(total)',
          getDecimalNoUptoNPlaces(totalUpdatedBillingAmount),
        );
        console.log(
          'getDecimalNoUptoNPlaces(dto.totalAmount)',
          getDecimalNoUptoNPlaces(dto.totalAmount),
        );
        throw new BadRequestException({
          key: 'totalAmount',
          message: `Total amount (${getDecimalNoUptoNPlaces(totalUpdatedBillingAmount)}) does not match billing total (${getDecimalNoUptoNPlaces(dto.totalAmount)}).`,
        });
      }
    }
  }

  private validateLineItemFromUpdateDto(
    item: IBillingLineItemEntity,
    billingRateTenure: BillingRateTenureEnum,
  ) {
    const { isValid, expectedTotal, actualTotal, difference } =
      new BillingLineItemEntityModel(item).validateTotalAmount(
        billingRateTenure,
      );

    if (!isValid) {
      throw new BadRequestException({
        key: 'lineItem.totalAmount',
        message: `Total amount for line item id:${item.id} is invalid. Expected: ${expectedTotal}, Actual: ${actualTotal}, Difference: ${difference}`,
      });
    }
  }

  async getCurrentUserOrgDetails(
    currentUser: IUserEntity,
    entityManager?: EntityManager,
  ): Promise<IOrganizationEntity> {
    const [organizationEntity] = await this.organizationService.search(
      {
        id: [currentUser.organizationId],
      },
      entityManager,
    );
    if (!organizationEntity) {
      throw new BadRequestException({
        key: 'organization.id',
        message: `Organization with id:${currentUser.organizationId} not found.`,
      });
    }
    return organizationEntity;
  }
}
