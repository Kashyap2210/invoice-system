import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

export interface IInventoryDeleteTransactionInput {
  currentUser: IUserEntity;
  id: number;
}

export type IInventoryDeleteTransactionOutput = boolean;
