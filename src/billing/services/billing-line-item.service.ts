import { BadRequestException, Injectable } from '@nestjs/common';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import {
  IBillingLineItemCreateDto,
  IBillingLineItemFilterDto,
  IBillingLineItemUpdateDto,
} from '../interfaces/billing-line-item.dto.interface';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingLineItemRepository } from '../repositories/billing-line-item.repository';

@Injectable()
export class BillingLineItemService {
  constructor(
    private readonly billingLineItemRepository: BillingLineItemRepository,
  ) {}

  async createBillingLineItem(
    currentUser: IUserEntity,
    dto: IBillingLineItemCreateDto,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to create billing line item.',
      });
    }

    const instance = this.billingLineItemRepository.getInstance(
      { ...dto, createdBy: currentUser.id },
      entityManager,
    );

    return this.billingLineItemRepository.create(instance, entityManager);
  }

  async updateBillingLineItem(
    currentUser: IUserEntity,
    id: number,
    dto: IBillingLineItemUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to update billing line item.',
      });
    }

    const [existingEntity] =
      await this.billingLineItemRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    return this.billingLineItemRepository.updateById(
      id,
      { ...existingEntity, ...dto, updatedBy: currentUser.id },
      entityManager,
    );
  }

  async searchBillingLineItems(
    currentUser: IUserEntity,
    filters: IBillingLineItemFilterDto,
    entityManager?: EntityManager,
  ): Promise<IBillingLineItemEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to search billing line items.',
      });
    }
    return this.billingLineItemRepository.getByFilter(filters, entityManager);
  }

  async deleteBillingLineItem(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete billing line item.',
      });
    }

    await this.billingLineItemRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    return this.billingLineItemRepository.deleteById(id, entityManager);
  }
}
