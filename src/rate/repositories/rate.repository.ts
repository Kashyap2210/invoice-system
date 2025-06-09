import { Injectable } from "@nestjs/common";
import { EntityManagerBaseService } from "@src/helpers/entity.base.manager";
import { EntityManager } from "typeorm";
import { RateEntity } from "../entities/rate.entity";
import { IRateCreateDto } from "../interfaces/rate.dto.interface";
import { IRateEntity } from "../interfaces/rate.entity.interface";

@Injectable()
export class RateRepository extends EntityManagerBaseService<IRateEntity> {
  getEntityClass(): new () => IRateEntity {
    return RateEntity;
  }

  getInstance(
    dto: IRateCreateDto & { createdBy: number },
    entityManager?: EntityManager,
  ): IRateEntity {
    const instance = this.getRepository(entityManager).create(dto);
    instance.createdBy = instance.updatedBy = dto.createdBy;
    console.log('instance', instance);
    return instance;
  }

  async create(
    Rate: IRateEntity,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    return this.getRepository(entityManager).save(Rate);
  }

  async updateById(
    id: number,
    updateEntity: IRateEntity,
    entityManager?: EntityManager,
  ): Promise<IRateEntity> {
    await this.getRepository(entityManager).update(id, updateEntity);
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
