import { CreateBillingDto } from '@src/billing/dto/create-billing.dto';
import {
  IBillingResponse,
  IClientEntity,
  IOrganizationEntity,
  IUserEntity,
} from 'invoice-system-common';

export interface IBillingCreateTransactionInput {
  currentUser: IUserEntity;
  dto: CreateBillingDto;
  clientEntity: IClientEntity;
  organizationEntity: IOrganizationEntity;
}

export interface IBillingCreateTransactionOutput extends IBillingResponse {}
