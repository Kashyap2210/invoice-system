import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { IClientEntity } from 'invoice-system-common';
import { ClientEntity } from '../entities/client.entity';

@Injectable()
export class ClientRepository extends EntityManagerBaseService<IClientEntity> {
  getEntityClass(): new () => IClientEntity {
    return ClientEntity;
  }
}
