import { CreateBillingDto } from '@src/billing/dto/create-billing.dto';
import { IBillingCreateResponse } from '@src/billing/interfaces/billing.entity.response';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

export interface IBillingTransactionInput {
  currentUser: IUserEntity;
  dto: CreateBillingDto;
}

export interface IBillingTransactionOutput extends IBillingCreateResponse {}
