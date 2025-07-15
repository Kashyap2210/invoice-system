import { CreateBillingDto } from '@src/billing/dto/create-billing.dto';
import { IBillingResponse, IUserEntity } from 'invoice-system-common';

export interface IBillingCreateTransactionInput {
  currentUser: IUserEntity;
  dto: CreateBillingDto;
}

export interface IBillingCreateTransactionOutput extends IBillingResponse {}
