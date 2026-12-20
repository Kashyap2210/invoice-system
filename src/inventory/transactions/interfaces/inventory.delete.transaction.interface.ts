import { IUserEntity } from 'invoice-system-common';

export interface IInventoryDeleteTransactionInput {
  currentUser: IUserEntity;
  id: number;
}

export type IInventoryDeleteTransactionOutput = boolean;
