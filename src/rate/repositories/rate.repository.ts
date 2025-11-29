import { Injectable } from '@nestjs/common';
import { EntityManagerBaseService } from '@src/shared/entity.base.manager';
import { EntityList, EntityType } from 'invoice-system-common';
import { RateEntity } from '../entities/rate.entity';

@Injectable()
export class RateRepository extends EntityManagerBaseService<
  EntityType<EntityList.RATE>
> {
  getEntityClass(): new () => EntityType<EntityList.RATE> {
    return RateEntity;
  }
}
