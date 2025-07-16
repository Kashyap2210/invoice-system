import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { InvoiceSequenceRepository } from '../repositories/invoice-sequence.repository';
import {
  IInvoiceSequenceEntity,
  IInvoiceSequenceEntityFilterDto,
  IInvoiceSqeuenceEntityCreateDto,
  IUserEntity,
} from 'invoice-system-common';

@Injectable()
export class InvoiceSequenceService {
  constructor(
    private readonly invoiceSequenceRepository: InvoiceSequenceRepository,
  ) {}

  async createInvoiceSequenceEntity(
    dto: IInvoiceSqeuenceEntityCreateDto,
    currentUser: IUserEntity,
    entityManager?: EntityManager,
  ): Promise<IInvoiceSequenceEntity> {
    const invoiceSequenceEntityInstance =
      this.invoiceSequenceRepository.getInstance(
        { ...dto, createdBy: currentUser.id },
        entityManager,
      );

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
