import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EntityManager } from 'typeorm';
import { UserRolesEnum } from '../enum/user.role.enum';
import {
  IUserCreateDto,
  IUserEntityFilterDto,
  IUserUpdateDto,
} from '../interfaces/user.dto.interface';
import { IUserEntity } from '../interfaces/user.entity.interface';
import { UserRepository } from '../repository/user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(
    dto: IUserCreateDto,
    currentUser?: IUserEntity,
    entityManager?: EntityManager,
  ) {
    if (dto.role === UserRolesEnum.STAFF && !currentUser) {
      throw new BadRequestException({
        key: 'currentUser',
        message: 'Only owner of organization can create a staff member',
      });
    }

    const existingUserByPhoneNumber: IUserEntity[] =
      await this.userRepository.getByFilter(
        {
          contactNo: [dto.contactNo],
          organizationId: [dto.organizationId], //<-- this will later come from currentUser.organizationId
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
          organizationId: [dto.organizationId], //<-- this will later come from currentUser.organizationId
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
          organizationId: [dto.organizationId], //<-- this will later come from currentUser.organizationId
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
          organizationId: [dto.organizationId], //<-- this will later come from currentUser.organizationId
        },
        entityManager,
      );
    if (existingUserByPanNo && existingUserByPanNo.length > 0) {
      throw new BadRequestException({
        key: 'panNo',
        message: `User with pan number ${dto.panNo} already exists in currentUsers organization.`,
      });
    }

    dto.password = await bcrypt.hash(dto.password, 10);

    const userInstance = this.userRepository.getInstance(
      { ...dto, createdBy: 1 }, //<-- this will later be currentUser.id
      entityManager,
    );
    return this.userRepository.create(userInstance, entityManager);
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
}
