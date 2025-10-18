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
import { IUserCreateDto } from 'invoice-system-common';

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

    let dtoUrls: (string | undefined)[] = [];

    try {
      dto = (await this.userService.uploadUserDocs(dto)) as IUserCreateDto;
      dtoUrls = [dto.panUrl, dto.aadharUrl];
      dtoUrls = dtoUrls.filter((url) => url !== undefined);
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
    } catch (error) {
      console.log('error', error);

      let fileNamesFromUrl: string[] = dtoUrls
        .map((url) =>
          url && url.length > 0
            ? this.userService.extractEpochFromKYCUrl(url)
            : null,
        )
        .filter((url): url is string => !!url);
      console.log('fileNamesFromUrl', fileNamesFromUrl);
      if (fileNamesFromUrl && fileNamesFromUrl.length > 0) {
        await this.userService.deleteExistingKYCDocuments(fileNamesFromUrl);
      }

      throw new BadRequestException({
        key: error.response?.key ?? 'unknown error',
        message:
          error.response?.message ??
          'Something went wrong in user create transaction.',
      });
    }
  }
}
