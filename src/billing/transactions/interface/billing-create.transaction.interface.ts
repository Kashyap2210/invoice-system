import { CreateBillingDto } from '@src/billing/dto/create-billing.dto';
import {
  IBillingResponse,
  IClientEntity,
  IUserEntity,
} from 'invoice-system-common';

export interface IBillingCreateTransactionInput {
  currentUser: IUserEntity;
  dto: CreateBillingDto;
  clientEntity: IClientEntity;
}

export interface IBillingCreateTransactionOutput extends IBillingResponse {}
