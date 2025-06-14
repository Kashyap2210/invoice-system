import { BadRequestException, Injectable } from '@nestjs/common';
import { IClientEntity } from '@src/client/interfaces/client.entity.interface';
import { ClientService } from '@src/client/services/client.service';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import { CreateBillingDto } from '../dto/create-billing.dto';
import { SearchBillingDto } from '../dto/search-billing.dto';
import { UpdateBillingDto } from '../dto/update-billing.dto';
import { BillingLineItemStatusEnum } from '../enums/billing-line-item-status.enum';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';
import { BillingStatusEnum } from '../enums/billing.status.enum';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import { IBillingResponse } from '../interfaces/billing.entity.response';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingCreateTransaction } from '../transactions/billing.create.transaction';
import { IBillingCreateTransactionInput } from '../transactions/interface/billing-create.transaction.interface';
import { BillingLineItemService } from './billing-line-item.service';
import { BillingActionEnum } from '../enums/billing.action.enum';

@Injectable()
export class BillingService {
  constructor(
    private readonly billingRepository: BillingRepository,
    private readonly clientService: ClientService,
    private readonly billingLineItemService: BillingLineItemService,
    private readonly billingCreateTransaction: BillingCreateTransaction,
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

    await this.validateCreateDto(currentUser, dto, entityManager);

    const completeDto: CreateBillingDto = {
      ...dto,
      organizationId: currentUser.organizationId,
      invoiceNo: '1',
      invoiceUrl: 'www.whatsapp.com',
    };

    const data: IBillingCreateTransactionInput = {
      currentUser,
      dto: completeDto,
    };

    return this.billingCreateTransaction.run(data);

    // const billingInstance = this.billingRepository.getInstance(
    //   { ...completeDto, createdBy: currentUser.id },
    //   entityManager,
    // );
    // const billingEntity = await this.billingRepository.create(
    //   billingInstance,
    //   entityManager,
    // );

    // let billingLineItems: IBillingLineItemEntity[] = [];
    // if (dto.lineItems && dto.lineItems.length > 0) {
    //   console.log('dto.lineItems', dto.lineItems);

    //   billingLineItems =
    //     await this.billingLineItemService.createBillingLineItemBulk(
    //       currentUser,
    //       dto.lineItems,
    //       billingEntity.id,
    //       dto.clientId,
    //       entityManager,
    //     );
    // }

    // return {
    //   billingEntity: billingEntity,
    //   billingLineItems: billingLineItems,
    // };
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
    const [existingBilling] = await this.billingRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );

    const updatedBillingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.action !== BillingActionEnum.CANCEL) {
      const dtoLineItemsToCreate = dto.lineItems.filter(
        (item) => item.action === BillingLineItemsActionEnum.CREATE,
      );

      await this.billingLineItemService.createBillingLineItemBulk(
        currentUser,
        dtoLineItemsToCreate,
        existingBilling.id,
        existingBilling.clientId,
        entityManager,
      );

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
        const existingLineItemEntityForUpdate = existingLineItemEntity.filter(
          (item) => item.id === id,
        );
        const lineItemFromDto = dtoLineItemsToValidate.filter(
          (item) => item.id === id,
        );
        if (
          existingLineItemEntityForUpdate &&
          existingLineItemEntityForUpdate.length > 0
        ) {
          if (lineItemFromDto[0].action === BillingLineItemsActionEnum.DELETE) {
            existingLineItemEntityForUpdate[0].status ===
              BillingLineItemStatusEnum.DELETED;
          } else if (
            lineItemFromDto[0].action === BillingLineItemsActionEnum.UPDATE
          ) {
            existingLineItemEntityForUpdate[0].status ===
              BillingLineItemStatusEnum.UPDATED;
          }
          const { action, ...dto } = lineItemFromDto[0];
          const updatedLineItemEntity: IBillingLineItemEntity = {
            ...existingLineItemEntityForUpdate[0],
            ...dto,
          };

          const updatedEntity =
            await this.billingLineItemService.updateBillingLineItem(
              currentUser,
              id,
              updatedLineItemEntity,
              existingBilling.id,
              existingBilling.clientId,
              entityManager,
            );
          updatedBillingLineItems.push(updatedEntity);
        }
      }
    }

    // line items are updated from above
    const { lineItems, ...rest } = dto;

    const updatedBilling = await this.billingRepository.updateById(
      id,
      { ...existingBilling, ...rest, updatedBy: currentUser.id },
      entityManager,
    );

    const response: IBillingResponse = {
      billingEntity: updatedBilling,
      billingLineItems: updatedBillingLineItems,
    };

    return response;
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: SearchBillingDto,
    entityManager?: EntityManager,
  ): Promise<IBillingEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }
    return this.billingRepository.getByFilter(filters, entityManager);
  }

  // async deleteBillingById(
  //   currentUser: IUserEntity,
  //   id: number,
  //   entityManager?: EntityManager,
  // ): Promise<boolean> {
  //   if (!currentUser) {
  //     throw new BadRequestException({
  //       key: 'userId',
  //       message: 'User must be logged in to delete rate.',
  //     });
  //   }
  //   await this.billingRepository.validatePresence(
  //     'id',
  //     [id],
  //     'id',
  //     entityManager,
  //   );
  //   return this.billingRepository.deleteById(id, entityManager);
  // }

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
}
