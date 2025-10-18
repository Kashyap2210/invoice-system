import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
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

    const kycDocsUrls: string[] = [
      existingUserEntity.aadharUrl,
      existingUserEntity.panUrl,
    ].filter((url): url is string => url !== undefined);

    let newKycDocsUrls: string[] = [];

    try {
      const dtoWithUrls = await this.userService.uploadUserDocs(dto);
      newKycDocsUrls = [dtoWithUrls.aadharUrl, dtoWithUrls.panUrl].filter(
        (url) => url !== undefined,
      );

      const updatedUser = await this.userRepository.updateById(
        id,
        { ...dto, updatedBy: 1 },
        manager,
      );

      const oldUrlFileNames: string[] = [];
      if (kycDocsUrls.length > 0) {
        for (const url of kycDocsUrls) {
          const validFileName = this.userService.extractEpochFromKYCUrl(url);
          if (validFileName) oldUrlFileNames.push(validFileName);
        }
      }

      // throw new Error('error');
      await this.userService.deleteExistingKYCDocuments(oldUrlFileNames);

      return updatedUser;
    } catch (error) {
      console.log('Error during user update');

      if (newKycDocsUrls.length > 0) {
        const newlyUploadedFiles: string[] = [];

        for (const file of newKycDocsUrls) {
          const validFileName = this.userService.extractEpochFromKYCUrl(file);
          if (validFileName) {
            newlyUploadedFiles.push(validFileName);
          }
        }

        await this.userService.deleteExistingKYCDocuments(newlyUploadedFiles);
      }

      throw new BadRequestException(error);
    }
  }
}
