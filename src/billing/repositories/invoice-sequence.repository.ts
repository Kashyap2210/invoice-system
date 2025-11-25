import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import {
  IInvoiceSequenceEntity,
  IInvoiceSqeuenceEntityCreateDto,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { InvoiceSequenceEntity } from '../entities/invoice-sequence.entity';

@Injectable()
export class InvoiceSequenceRepository extends EntityManagerBaseService<IInvoiceSequenceEntity> {
  getEntityClass(): new () => IInvoiceSequenceEntity {
    return InvoiceSequenceEntity;
  }

  // getInstance(
  //   dto: IInvoiceSqeuenceEntityCreateDto & { createdBy: number },
  //   entityManager?: EntityManager,
  // ): IInvoiceSequenceEntity {
  //   const instance = this.getRepository(entityManager).create(dto);
  //   instance.createdBy = instance.updatedBy = dto.createdBy;
  //   // console.log('instance', instance);
  //   return instance;
  // }

  async create(
    entity: IInvoiceSequenceEntity,
    entityManager?: EntityManager,
  ): Promise<IInvoiceSequenceEntity> {
    return this.getRepository(entityManager).save(entity);
  }

  async updateById(
    id: number,
    updateEntity: IInvoiceSequenceEntity,
    entityManager?: EntityManager,
  ): Promise<IInvoiceSequenceEntity> {
    await this.getRepository(entityManager).update(id, updateEntity);
    const updatedEntity = await this.getByFilter({ id: [id] }, entityManager);
    return updatedEntity[0];
  }
}
