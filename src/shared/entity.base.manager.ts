import { BadRequestException, Injectable } from '@nestjs/common';
import {
  EntityList,
  EntityType,
  IEntityCreateDto,
  IEntityFilterData,
  IEntityUpdateDto,
} from 'invoice-system-common';
import {
  DeepPartial,
  EntityManager,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@Injectable()
export abstract class EntityManagerBaseService<
  T extends EntityType<EntityList>,
> {
  protected readonly globalEntityManager: EntityManager;
  constructor(globalEntityManager: EntityManager) {
    this.globalEntityManager = globalEntityManager;
  }

  getEntityManager(entityManager?: EntityManager): EntityManager {
    return entityManager ?? this.globalEntityManager;
  }

  abstract getEntityClass(): new () => T;

  getRepository(entityManager?: EntityManager): Repository<T> {
    // if (!entityManager) {
    //   throw new Error('Entity Manager Is Required');
    // }
    const effectiveEntityManager: EntityManager =
      this.getEntityManager(entityManager);
    return effectiveEntityManager.getRepository(this.getEntityClass());
  }

  getQueryBuilder(entityManager: EntityManager): SelectQueryBuilder<T> {
    const repository: Repository<T> = this.getRepository(entityManager);
    return repository.createQueryBuilder(repository.metadata.tableName);
  }

  async validatePresence<P>(
    propertyName: string,
    propertyValues: P[],
    key?: string,
    entityManager?: EntityManager,
  ): Promise<T[]> {
    const repository: Repository<T> = this.getRepository(entityManager);
    const tableName: string = repository.metadata.tableName;

    // Correctly parameterize the query using the IN clause
    const query = repository
      .createQueryBuilder(tableName)
      .andWhere(`${tableName}.${propertyName} IN (:...propertyValues)`, {
        propertyValues,
      });

    // Execute the query
    const entities: T[] = await query.getMany();

    // Find missing values that don't exist in the entities
    const existingValues = entities.map((entity) => entity[propertyName]);
    const missingValues = propertyValues.filter(
      (value) => !existingValues.includes(value),
    );

    // If there are missing values, throw an error
    if (missingValues.length > 0) {
      throw new BadRequestException({
        key: key || propertyName,
        message: `${tableName.charAt(0).toUpperCase() + tableName.slice(1)} with ${propertyName} ${missingValues.join(
          ', ',
        )} not found.`,
      });
    }

    return entities;
  }

  async deleteById<P>(
    id: number,
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const repository = this.getRepository(entityManager);
    const tableName = repository.metadata.tableName;
    const entity = await repository.delete(id);
    if (entity.affected === 0) {
      throw new BadRequestException({
        key: id,
        message: `${tableName.charAt(0).toUpperCase() + tableName.slice(1)} entity with ${id} not found`,
      });
    }
    return true;
    // return entity;
  }

  async getByFilter(
    filter: IEntityFilterData<EntityType<EntityList>>,
    entityManager?: EntityManager,
  ): Promise<T[]> {
    const repository = this.getRepository(entityManager);
    const tableName = repository.metadata.tableName;

    console.log(
      `this is the filter for  getByFilter on entity '${tableName}'`,
      filter,
    );

    // Initialize the query builder
    let query = repository.createQueryBuilder(tableName);

    // Loop through the filter object to dynamically build the query
    for (const [property, value] of Object.entries(filter)) {
      if (value === undefined || value === null) continue;
      const normalizedValue = Array.isArray(value) ? value : [value];

      if (normalizedValue.length === 0) continue;

      query = query.andWhere(`${tableName}.${property} IN (:...${property})`, {
        [property]: normalizedValue,
      });
    }

    // console.log('query', query.getQueryAndParameters());

    // Execute the query and fetch the results
    const entities = await query.getMany();
    return entities;
  }

  async deleteMany<P>(
    ids: number[],
    entityManager?: EntityManager,
  ): Promise<boolean> {
    const repository = this.getRepository(entityManager);
    const tableName = repository.metadata.tableName;

    const entities = await repository.delete(ids);
    if (entities.affected === 0) {
      throw new BadRequestException({
        key: ids,
        message: `${tableName.charAt(0).toUpperCase() + tableName.slice(1)} entities with ${ids.join(',')} not found`,
      });
    }
    return entities.affected === 1 ? true : false;
  }

  async getInstance(
    data: IEntityCreateDto<T>,
    entityManager?: EntityManager,
  ): Promise<T> {
    return this.getRepository(entityManager).create(data as DeepPartial<T>);
  }

  async create(entity: T, entityManager?: EntityManager): Promise<T> {
    return this.getRepository(entityManager).save(entity);
  }

  async updateById(
    id: number,
    entity: IEntityUpdateDto<T> & { updatedBy: number },
    entityManager?: EntityManager,
  ): Promise<T> {
    await this.getRepository(entityManager).update(
      id,
      entity as QueryDeepPartialEntity<T>,
    );
    const updatedEntity = await this.getByFilter({ id: [id] }, entityManager);
    return updatedEntity[0];
  }
}
