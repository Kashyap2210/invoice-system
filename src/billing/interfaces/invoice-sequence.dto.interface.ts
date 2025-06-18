import { IEntityCreateDto } from '@src/helpers/generics';
import { IInvoiceSequenceEntity } from './invoice-sequence.entity.interface';

export interface IInvoiceSqeuenceEntityCreateDto
  extends IEntityCreateDto<IInvoiceSequenceEntity> {}
