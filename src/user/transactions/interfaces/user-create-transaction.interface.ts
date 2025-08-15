
import { IUserCreateDto, IUserEntity } from 'invoice-system-common';

export interface IUserCreateTransactionInputData {
  dto: IUserCreateDto;
  currentUser?: IUserEntity;
}

export interface IUserCreateTransactionOutputData extends IUserEntity {}

