import { CreateBillingDto } from '@src/billing/dto/create-billing.dto';
import { IBillingResponse } from '@src/billing/interfaces/billing.entity.response';
import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

export interface IBillingCreateTransactionInput {
  currentUser: IUserEntity;
  dto: CreateBillingDto;
}

export interface IBillingCreateTransactionOutput extends IBillingResponse {}
