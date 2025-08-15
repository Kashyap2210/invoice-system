import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { IUserCreateDto } from 'invoice-system-common';
import { DataSource, EntityManager } from 'typeorm';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserRepository } from '../repository/user.repository';
import { UserService } from '../service/user.service';
import {
  IUserUpdateTransactionInputData,
  IUserUpdateTransactionOutputData,
} from './interfaces/user-update-transaction.interface';

@Injectable()
export class UserUpdateTransaction extends BaseTransaction<
  IUserUpdateTransactionInputData,
  IUserUpdateTransactionOutputData
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,

    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,

    private readonly userRepository: UserRepository,
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IUserUpdateTransactionInputData,
    manager: EntityManager,
  ): Promise<IUserUpdateTransactionOutputData> {
    const { id, dto, existingUserEntity, currentUser } = data;

    const createDto: IUserCreateDto = Object.assign(new CreateUserDto(), {
      ...existingUserEntity,
      ...dto,
    });

    await this.userService.uploadUserDocs(createDto);

    return this.userRepository.updateById(
      id,
      { ...dto, updatedBy: 1 },
      manager,
    );
  }
}
