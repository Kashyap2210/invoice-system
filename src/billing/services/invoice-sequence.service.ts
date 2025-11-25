import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { InvoiceSequenceRepository } from '../repositories/invoice-sequence.repository';
import {
  EntityList,
  EntityType,
  IInvoiceSequenceEntity,
  IInvoiceSequenceEntityFilterDto,
  IInvoiceSqeuenceEntityCreateDto,
  IUserEntity,
} from 'invoice-system-common';
import { BaseService } from '@src/shared/base.service';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';

@Injectable()
export class InvoiceSequenceService extends BaseService<EntityList.INVOICE_SEQUENCE_ENTITY> {
  constructor(
    private readonly invoiceSequenceRepository: InvoiceSequenceRepository,
  ) {
    super(EntityList.INVOICE_SEQUENCE_ENTITY);
  }

  getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<EntityList.INVOICE_SEQUENCE_ENTITY>> {
    return this.invoiceSequenceRepository;
  }

  async createInvoiceSequenceEntity(
    dto: IInvoiceSqeuenceEntityCreateDto,
    currentUser: IUserEntity,
    entityManager?: EntityManager,
  ): Promise<IInvoiceSequenceEntity> {
    const invoiceSequenceEntityInstance = await this.getInstanceBase(
      { ...dto },
      entityManager,
    );
    invoiceSequenceEntityInstance.createdBy =
      invoiceSequenceEntityInstance.updatedBy = currentUser.id;

    const invoiceSequenceEntity = await this.invoiceSequenceRepository.create(
      invoiceSequenceEntityInstance,
      entityManager,
    );

    const invoiceNo = `MT-${String(invoiceSequenceEntity.id).padStart(3, '0')}`;

    const updatedInvoiceSequenceEntity =
      await this.invoiceSequenceRepository.updateById(
        invoiceSequenceEntity.id,
        {
          ...invoiceSequenceEntity,
          invoiceNo: invoiceNo,
          updatedBy: currentUser.id,
        },
        entityManager,
      );

    // whatever the invoiceSequenceEntity.invoiceNo is we save that in the billing
    return updatedInvoiceSequenceEntity;
  }

  async getByFilter(
    filters: IInvoiceSequenceEntityFilterDto,
    entityManager?: EntityManager,
  ): Promise<IInvoiceSequenceEntity[]> {
    return (
      await this.invoiceSequenceRepository.getByFilter(filters, entityManager)
    ).sort(
      (a, b) =>
        new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime(),
    );
  }
}
