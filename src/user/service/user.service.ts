import { BadRequestException, Injectable } from '@nestjs/common';
import { SupabaseService } from '@src/document/services/supabase.service';
import * as bcrypt from 'bcrypt';
import {
  IUserCreateDto,
  IUserEntity,
  IUserEntityFilterDto,
  IUserUpdateDto,
  UserRolesEnum,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { UserRepository } from '../repository/user.repository';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly supabaseService: SupabaseService,
  ) {}

  async create(
    dto: IUserCreateDto,
    currentUser?: IUserEntity,
    entityManager?: EntityManager,
  ) {
    await this.validateUserCreateDtoDetails(dto, currentUser, entityManager);

    dto.password = await bcrypt.hash(dto.password, 10);

    console.log('dto', dto);
    console.log('typeof', typeof dto.isResponsiblePerson);

    await this.uploadKYCDocs(dto);

    console.log('dto', dto);

    // throw new Error('Error');
    const userInstance = this.userRepository.getInstance(
      {
        ...dto,
        // createdBy: currentUser ? currentUser.id : 7,
        createdBy: 7,
      }, //<-- this will later be currentUser.id
      entityManager,
    );
    userInstance.organizationId = currentUser?.organizationId ?? 1;

    return this.userRepository.create(userInstance, entityManager);
  }

  private async uploadKYCDocs(dto: IUserCreateDto) {
    if (dto.aadharFile) {
      console.log('dto.aadharFile', dto.aadharFile);
      dto.aadharUrl = await this.supabaseService.uploadKYCDocs(
        dto.aadharFile.buffer,
        this.generateKYCFileName(dto.name, 'aadhar'),
      );
      delete dto['aadharFile'];
    }
    if (dto.panFile) {
      console.log('dto.panFile', dto.panFile);
      dto.panUrl = await this.supabaseService.uploadKYCDocs(
        dto.panFile.buffer,
        this.generateKYCFileName(dto.name, 'pan'),
      );
      delete dto['panFile'];
    }
  }

  private async validateUserCreateDtoDetails(
    dto: IUserCreateDto,
    currentUser: IUserEntity | undefined,
    entityManager: EntityManager | undefined,
  ) {
    // if (dto.role === UserRolesEnum.STAFF && !currentUser ) {
    //   throw new BadRequestException({
    //     key: 'currentUser',
    //     message: 'Only owner of organization can create a staff member',
    //   });
    // }

    const existingUserByPhoneNumber: IUserEntity[] =
      await this.userRepository.getByFilter(
        {
          contactNo: [dto.contactNo],
          organizationId: [currentUser?.organizationId ?? 1], //<-- this will later come from currentUser.organizationId
        },
        entityManager,
      );
    if (existingUserByPhoneNumber && existingUserByPhoneNumber.length > 0) {
      throw new BadRequestException({
        key: 'contactNo',
        message: `User with contact number ${dto.contactNo} already exists in currentUsers organization.`,
      });
    }

    const existingUserByEmail: IUserEntity[] =
      await this.userRepository.getByFilter(
        {
          emailId: [dto.emailId],
          organizationId: [currentUser?.organizationId ?? 1], //<-- this will later come from currentUser.organizationId
        },
        entityManager,
      );
    if (existingUserByEmail && existingUserByEmail.length > 0) {
      throw new BadRequestException({
        key: 'email',
        message: `User with email ${dto.emailId} already exists in currentUsers organization.`,
      });
    }

    const existingUserByAadharNumber: IUserEntity[] =
      await this.userRepository.getByFilter(
        {
          aadharNo: [dto.aadharNo],
          organizationId: [currentUser?.organizationId ?? 1], //<-- this will later come from currentUser.organizationId
        },
        entityManager,
      );
    if (existingUserByAadharNumber && existingUserByAadharNumber.length > 0) {
      throw new BadRequestException({
        key: 'aadharNo',
        message: `User with aadhar number ${dto.aadharNo} already exists in currentUsers organization.`,
      });
    }

    const existingUserByPanNo: IUserEntity[] =
      await this.userRepository.getByFilter(
        {
          panNo: [dto.panNo],
          organizationId: [currentUser?.organizationId ?? 1], //<-- this will later come from currentUser.organizationId
        },
        entityManager,
      );
    if (existingUserByPanNo && existingUserByPanNo.length > 0) {
      throw new BadRequestException({
        key: 'panNo',
        message: `User with pan number ${dto.panNo} already exists in currentUsers organization.`,
      });
    }
  }

  async updateUserById(
    currentUser: IUserEntity,
    id: number,
    dto: IUserUpdateDto,
    entityManager?: EntityManager,
  ): Promise<IUserEntity> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }

    if (dto.emailId) {
      const existingUserByEmail: IUserEntity[] =
        await this.userRepository.getByFilter(
          {
            emailId: [dto.emailId],
            organizationId: [currentUser.organizationId ?? 1], //<-- this will later come from currentUser.organizationId
          },
          entityManager,
        );
      if (
        existingUserByEmail &&
        existingUserByEmail.length > 0 &&
        existingUserByEmail[0].id !== id
      ) {
        throw new BadRequestException({
          key: 'email',
          message: `User with email ${dto.emailId} already exists in currentUsers organization.`,
        });
      }
    }
    if (dto.emailId) {
      const existingUserByEmail: IUserEntity[] =
        await this.userRepository.getByFilter(
          {
            emailId: [dto.emailId],
            organizationId: [currentUser.organizationId ?? 1],
          },
          entityManager,
        );

      if (
        existingUserByEmail &&
        existingUserByEmail.length > 0 &&
        existingUserByEmail[0].id !== id
      ) {
        throw new BadRequestException({
          key: 'email',
          message: `User with email ${dto.emailId} already exists in currentUsers organization.`,
        });
      }
    }

    if (dto.contactNo) {
      const existingUserByPhoneNumber: IUserEntity[] =
        await this.userRepository.getByFilter(
          {
            contactNo: [dto.contactNo],
            organizationId: [currentUser.organizationId ?? 1],
          },
          entityManager,
        );

      if (
        existingUserByPhoneNumber &&
        existingUserByPhoneNumber.length > 0 &&
        existingUserByPhoneNumber[0].id !== id
      ) {
        throw new BadRequestException({
          key: 'contactNo',
          message: `User with contact number ${dto.contactNo} already exists in currentUsers organization.`,
        });
      }
    }

    if (dto.aadharNo) {
      const existingUserByAadharNumber: IUserEntity[] =
        await this.userRepository.getByFilter(
          {
            aadharNo: [dto.aadharNo],
            organizationId: [currentUser.organizationId ?? 1],
          },
          entityManager,
        );

      if (
        existingUserByAadharNumber &&
        existingUserByAadharNumber.length > 0 &&
        existingUserByAadharNumber[0].id !== id
      ) {
        throw new BadRequestException({
          key: 'aadharNo',
          message: `User with aadhar number ${dto.aadharNo} already exists in currentUsers organization.`,
        });
      }
    }

    if (dto.panNo) {
      const existingUserByPanNo: IUserEntity[] =
        await this.userRepository.getByFilter(
          {
            panNo: [dto.panNo],
            organizationId: [currentUser.organizationId ?? 1],
          },
          entityManager,
        );

      if (
        existingUserByPanNo.length > 0 &&
        existingUserByPanNo &&
        existingUserByPanNo[0].id !== id
      ) {
        throw new BadRequestException({
          key: 'panNo',
          message: `User with pan number ${dto.panNo} already exists in currentUsers organization.`,
        });
      }
    }

    const [existingUserEntity] = await this.userRepository.validatePresence(
      'id',
      [id],
      'id',
      entityManager,
    );

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    const updatedUserEntity: IUserEntity = {
      ...existingUserEntity,
      ...dto,
      updatedOn: new Date(),
      updatedBy: 1, //<-- this will later come from currentUser.id
    };
    return this.userRepository.updateById(id, updatedUserEntity, entityManager);
  }

  async getUsersByFilter(
    dto: IUserEntityFilterDto,
    currentUser?: IUserEntity,
    entityManager?: EntityManager,
  ): Promise<IUserEntity[]> {
    // if (!currentUser) {
    //   throw new BadRequestException({
    //     key: 'userId',
    //     message: 'User must be logged in to edit details.',
    //   });
    // }
    console.log('dto 1', dto);
    if (currentUser) {
      return this.userRepository.getByFilter(
        { ...dto, organizationId: [currentUser.organizationId] },
        entityManager,
      );
    }
    return this.userRepository.getByFilter(dto, entityManager);
  }

  async deleteUser(
    currentUser: IUserEntity,
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'userId',
        message: 'User must be logged in to edit details.',
      });
    }
    await this.userRepository.validatePresence('id', [id], 'id', entityManager);
    return this.userRepository.deleteById(id, entityManager);
  }

  private generateKYCFileName(
    userName: string,
    docType: 'aadhar' | 'pan',
  ): string {
    const timestamp = Date.now();
    // Replace spaces with underscores and lowercase to keep it filesystem friendly
    const safeName = userName.trim().toLowerCase().replace(/\s+/g, '_');
    return `${timestamp}-${safeName}-${docType}.pdf`;
  }
}
