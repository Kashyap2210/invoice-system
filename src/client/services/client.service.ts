import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import {
  IClientCreateDto,
  IClientEntityFilterDto,
  IClientUpdateDto,
} from '../interfaces/client.dto.interface';
import { IClientEntity } from '../interfaces/client.entity.interface';
import { ClientRepository } from '../repositories/client.repository';

@Injectable()
export class ClientService {
  constructor(private readonly clientRepository: ClientRepository) {}

  async createClientEntity(
    dto: IClientCreateDto,
    entityManager?: EntityManager,
  ) {
    const clientInstance = this.clientRepository.getInstance(
      { ...dto, createdBy: 1 },
      entityManager,
    );
    const clientEntity = await this.clientRepository.create(
      clientInstance,
      entityManager,
    );
    return clientEntity;
  }

  async updateClientById(
    id: number,
    dto: IClientUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IClientEntity> {
    const [existingClientEntity] = await this.clientRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    const updatedEntity = await this.clientRepository.updateById(
      id,
      { ...existingClientEntity, ...dto, updatedBy: 1 },
      entityManager,
    );
    return updatedEntity;
  }

  async searchByFilter(
    filters: IClientEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IClientEntity[]> {
    return this.clientRepository.getByFilter(filters, entityManager);
  }

  async deleteClientById(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    await this.clientRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );
    return this.clientRepository.deleteById(id, entityManager);
  }
}
