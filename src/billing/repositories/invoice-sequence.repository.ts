import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { IInvoiceSequenceEntity } from 'invoice-system-common';
import { InvoiceSequenceEntity } from '../entities/invoice-sequence.entity';

@Injectable()
export class InvoiceSequenceRepository extends EntityManagerBaseService<IInvoiceSequenceEntity> {
  getEntityClass(): new () => IInvoiceSequenceEntity {
    return InvoiceSequenceEntity;
  }
}
