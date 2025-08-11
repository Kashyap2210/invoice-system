import { BadRequestException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { ClientRepository } from '../repositories/client.repository';
import {
  IClientCreateDto,
  IClientEntity,
  IClientEntityFilterDto,
  IClientUpdateDto,
  IUserEntity,
} from 'invoice-system-common';

@Injectable()
export class ClientService {
  constructor(private readonly clientRepository: ClientRepository) {}

  async createClientEntity(
    currentUser: IUserEntity,
    dto: IClientCreateDto,
    entityManager?: EntityManager,
  ) {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    const clientInstance = this.clientRepository.getInstance(
      { ...dto, createdBy: currentUser.id },
      entityManager,
    );

    clientInstance.organizationId = currentUser.organizationId;
    const clientEntity = await this.clientRepository.create(
      clientInstance,
      entityManager,
    );
    return clientEntity;
  }

  async updateClientById(
    currentUser: IUserEntity,
    id: number,
    dto: IClientUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IClientEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    const [existingClientEntity] = await this.clientRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    const updatedEntity = await this.clientRepository.updateById(
      id,
      { ...existingClientEntity, ...dto, updatedBy: currentUser.id },
      entityManager,
    );
    return updatedEntity;
  }

  async searchByFilter(
    currentUser: IUserEntity,
    filters: IClientEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IClientEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    return this.clientRepository.getByFilter(
      { ...filters, organizationId: [currentUser.organizationId] },
      entityManager,
    );
  }

  async deleteClientById(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    await this.clientRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    return this.clientRepository.deleteById(id, entityManager);
  }

  async validatePresence(
    currentUser: IUserEntity,
    propertyName: string,
    propertyValue: any[],
    entityManager?: EntityManager,
  ): Promise<IClientEntity[]> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    return this.clientRepository.validatePresence(
      propertyName,
      propertyValue,
      propertyName,
      entityManager,
    );
  }
}
