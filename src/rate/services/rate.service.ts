import { BadRequestException, Injectable } from '@nestjs/common';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';
import { EntityManager } from 'typeorm';
import {
  IRateCreateDto,
  IRateEntityFilterDto,
  IRateUpdateDto,
} from '../interfaces/rate.dto.interface';
import { IRateEntity } from '../interfaces/rate.entity.interface';
import { RateRepository } from '../repositories/rate.repository';

@Injectable()
export class RateService {
  constructor(
    private readonly rateRepository: RateRepository,
    private readonly inventoryService: InventoryService,
  ) {}

  async createRateEntity(
    currentUser: IUserEntity,
    dto: IRateCreateDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to create rate.',
      });
    }

    // inventory should exists in the organization
    const [inventoryEntity] = await this.inventoryService.validatePresence(
      currentUser,
      'id',
      dto.inventoryId,
      entityManager,
    );

    // rate should not exists for the same furniture in the organizaiton
    const existingRateEntity = await this.rateRepository.getByFilter(
      {
        inventoryId: [dto.inventoryId],
        organizationId: [dto.organizationId],
      },
      entityManager,
    );
    if (existingRateEntity && existingRateEntity.length > 0) {
      throw new BadRequestException({
        key: 'rate',
        message: `Rate already exists for inventory with name: '${inventoryEntity.name}' `,
      });
    }

    const rateInstance = this.rateRepository.getInstance(
      {
        ...dto,
        organizationId: currentUser.organizationId,
        createdBy: currentUser.id,
      },
      entityManager,
    );

    const rateEntity: IRateEntity = await this.rateRepository.create(
      rateInstance,
      entityManager,
    );

    return rateEntity;
  }

  async updateRateById(
    currentUser: IUserEntity,
    id: number,
    dto: IRateUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to update rate.',
      });
    }

    const [existingRateEntity] = await this.rateRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );

    const updateEntity: IRateEntity = {
      ...existingRateEntity,
      ...dto,
    };

    // validate inventory(furniture) exists
    // if inventory is present in dto we validate the new id or else
    // for exception we get the old inventory entity
    const inventoryEnitity = await this.inventoryService.validatePresence(
      currentUser,
      'id',
      dto.inventoryId,
      entityManager,
    );

    // validate if rate does not already exists for inventoryId
    const existingRateEntityForInventoryId =
      await this.rateRepository.getByFilter(
        {
          invetoryId: [updateEntity.inventoryId],
          organizationId: [currentUser.organizationId],
        },
        entityManager,
      );

    if (
      existingRateEntityForInventoryId &&
      existingRateEntityForInventoryId.length > 0 &&
      existingRateEntityForInventoryId[0].id !== id
    ) {
      throw new BadRequestException({
        key: 'rate',
        message: `Rate already exists for inventory with name: ${inventoryEnitity[0].name}`,
      });
    }

    const updatedEntity: IRateEntity = await this.rateRepository.updateById(
      id,
      { ...existingRateEntity, ...dto, updatedBy: currentUser.id },
      entityManager,
    );

    return updatedEntity;
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: IRateEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to search rates.',
      });
    }

    return this.rateRepository.getByFilter(filters, entityManager);
  }

  async deleteRateById(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to delete rate.',
      });
    }

    await this.rateRepository.validatePresence('id', [id], 'id', entityManager);

    return this.rateRepository.deleteById(id, entityManager);
  }
}
