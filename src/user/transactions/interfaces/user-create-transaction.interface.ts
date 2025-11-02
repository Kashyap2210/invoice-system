import { IUserCreateDto, IUserEntity } from 'invoice-system-common';

export interface IUserCreateTransactionInputData {
  dto: IUserCreateDto;
}

export interface IUserCreateTransactionOutputData extends IUserEntity {}
