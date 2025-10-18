import { IUserEntity, IUserUpdateDto } from 'invoice-system-common';

export interface IUserUpdateTransactionInputData {
  id: number;
  dto: IUserUpdateDto;
  existingUserEntity: IUserEntity;
  currentUser?: IUserEntity;
}

export interface IUserUpdateTransactionOutputData extends IUserEntity {}
