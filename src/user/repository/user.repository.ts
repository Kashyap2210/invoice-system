import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UserRepository extends EntityManagerBaseService<UserEntity> {
  getEntityClass(): new () => UserEntity {
    return UserEntity;
  }
}
