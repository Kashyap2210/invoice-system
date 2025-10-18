import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/helpers/entity.base.manager';
import {
  IUserCreateDto,
  IUserEntity,
  IUserUpdateDto,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UserRepository extends EntityManagerBaseService<UserEntity> {
  getEntityClass(): new () => UserEntity {
    return UserEntity;
  }

  getInstance(
    dto: IUserCreateDto & { createdBy: number },
    entityManager?: EntityManager,
  ): IUserEntity {
    const instance = this.getRepository(entityManager).create(dto);
    instance.createdBy = instance.updatedBy = dto.createdBy;
    console.log('instance', instance);
    return instance;
  }

  async create(
    dto: IUserEntity,
    entityManager?: EntityManager,
  ): Promise<IUserEntity> {
    return this.getRepository(entityManager).save(dto);
  }

  async updateById(
    id: number,
    dto: IUserUpdateDto & { updatedBy: number },
    entityManager?: EntityManager,
  ): Promise<IUserEntity> {
    await this.getRepository(entityManager).update(id, dto);
    const updatedEntity = await this.getByFilter({ id: [id] }, entityManager);

    return updatedEntity[0];
  }

  async deleteById<P>(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const isDeleted = await this.getRepository(entityManager).delete(id);
    return isDeleted.affected === 1 ? true : false;
  }
}
