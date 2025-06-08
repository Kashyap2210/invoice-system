import { IUserEntity } from '@src/user/interfaces/user.entity.interface';

export type IUserEntityExclude = 'password';

export interface IUserEntityExcludeDetails
  extends Omit<IUserEntity, IUserEntityExclude> {}

export interface ILoginResponse {
  currentUser: IUserEntityExcludeDetails;
  accessToken: string;
}
