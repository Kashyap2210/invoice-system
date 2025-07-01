import { BadRequestException, Injectable } from '@nestjs/common';
import { IInventoryEntity } from '@src/inventory/interfaces/inventory.entity.interface';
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
    await this.validateCreateDtoDetails(currentUser, dto, entityManager);

    const rateInstance = this.rateRepository.getInstance(
      {
        ...dto,
        organizationId: currentUser.organizationId,
        createdBy: currentUser.id,
      },
      entityManager,
    );
    rateInstance.organizationId = currentUser.organizationId;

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

    const updateEntity: IRateEntity = await this.validateUpdateDtoDetails(
      currentUser,
      id,
      dto,
      entityManager,
    );

    const updatedEntity: IRateEntity = await this.rateRepository.updateById(
      id,
      { ...updateEntity, updatedBy: currentUser.id },
      entityManager,
    );

    return updatedEntity;
  }

  private async validateUpdateDtoDetails(
    currentUser: IUserEntity,
    id: number,
    dto: IRateUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    if (
      dto.organizationId &&
      dto.organizationId !== currentUser.organizationId
    ) {
      throw new BadRequestException({
        key: 'organizationId',
        message:
          'Organzation id cannot be changed once a rate for an inventory is created.',
      });
    }

    const [existingRateEntity]: IRateEntity[] =
      await this.rateRepository.validatePresence(
        'id',
        [id],
        'id',
        entityManager,
      );

    // validate inventory(furniture) exists
    // if inventory is present in dto we validate the new id or else
    // for exception we get the old inventory entity
    let inventoryEnitity: IInventoryEntity[] = [];
    if (dto.inventoryId) {
      inventoryEnitity = await this.inventoryService.validatePresence(
        currentUser,
        'id',
        dto.inventoryId,
        entityManager,
      );
    }

    const updateEntity: IRateEntity = {
      ...existingRateEntity,
      ...dto,
    };

    // validate if rate does not already exists for inventoryId
    const existingRateEntityForInventoryId: IRateEntity[] =
      await this.rateRepository.getByFilter(
        {
          inventoryId: [updateEntity.inventoryId],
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

    return updateEntity;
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

    return this.rateRepository.getByFilter(
      { ...filters, organizationId: [currentUser.organizationId] },
      entityManager,
    );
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

  private async validateCreateDtoDetails(
    currentUser: IUserEntity,
    dto: IRateCreateDto,
    entityManager?: EntityManager,
  ) {
    let inventoryEnitity: IInventoryEntity[] =
      await this.inventoryService.validatePresence(
        currentUser,
        'id',
        dto.inventoryId,
        entityManager,
      );

    // rate should not exists for the same furniture in the organizaiton
    const existingRateEntity = await this.rateRepository.getByFilter(
      {
        inventoryId: [dto.inventoryId],
        organizationId: [currentUser.organizationId],
      },
      entityManager,
    );
    if (
      inventoryEnitity &&
      inventoryEnitity.length > 0 &&
      existingRateEntity &&
      existingRateEntity.length > 0
    ) {
      throw new BadRequestException({
        key: 'rate',
        message: `Rate already exists for inventory with name: '${inventoryEnitity[0].name}' `,
      });
    }
  }
}
