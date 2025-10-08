import {
  BadRequestException,
  Inject,
  Injectable,
  forwardRef,
} from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { UserRepository } from '../repository/user.repository';
import { UserService } from '../service/user.service';
import {
  IUserCreateTransactionInputData,
  IUserCreateTransactionOutputData,
} from './interfaces/user-create-transaction.interface';

@Injectable()
export class UserCreateTransaction extends BaseTransaction<
  IUserCreateTransactionInputData,
  IUserCreateTransactionOutputData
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
    data: IUserCreateTransactionInputData,
    manager: EntityManager,
  ): Promise<IUserCreateTransactionOutputData> {
    let { dto, currentUser } = data;

    dto = await this.userService.uploadUserDocs(dto);

    // throw new Error('Error');
    const userInstance = this.userRepository.getInstance(
      {
        ...dto,
        // createdBy: currentUser ? currentUser.id : 7,
        createdBy: 7,
      },
      manager,
    );

    userInstance.organizationId = currentUser?.organizationId ?? 1;

    // console.log('currentUser', currentUser);
    // console.log('userInstance', userInstance);
    // throw new BadRequestException({ key: 'error', message: 'error' });

    return this.userRepository.create(userInstance, manager);
  }
}
