import { BadRequestException, Injectable } from '@nestjs/common';
import { IClientEntity } from '@src/client/interfaces/client.entity.interface';
import { ClientService } from '@src/client/services/client.service';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import { CreateBillingDto } from '../dto/create-billing.dto';
import { SearchBillingDto } from '../dto/search-billing.dto';
import { UpdateBillingDto } from '../dto/update-billing.dto';
import { BillingStatusEnum } from '../enums/billing.status.enum';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import { IBillingCreateResponse } from '../interfaces/billing.entity.response';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingCreateTransaction } from '../transactions/billing.create.transaction';
import { IBillingTransactionInput } from '../transactions/interface/billing-create.transaction.interface';
import { BillingLineItemService } from './billing-line-item.service';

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
  ): Promise<IBillingCreateResponse> {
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

    const data: IBillingTransactionInput = {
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
  ): Promise<IBillingEntity> {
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
    const updatedBilling = await this.billingRepository.updateById(
      id,
      { ...existingBilling, ...dto, updatedBy: currentUser.id },
      entityManager,
    );
    return updatedBilling;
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
