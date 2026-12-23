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
    const existingValues = entities.map(
      (entity) => (entity as unknown as Record<string, unknown>)[propertyName],
    );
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

  async deleteById(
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
    filter: IEntityFilterData<T>,
    entityManager?: EntityManager,
  ): Promise<T[]> {
    const {
      columnKeys,
      orderBy,
      limit,
      // entities,
      // relations,
      include,
      greaterThan,
      lessThan,
      ge,
      le,
      ...rest
    } = filter;

    const repository = this.getRepository(entityManager);
    const tableName = repository.metadata.tableName;

    // Initialize the query builder
    let query = repository.createQueryBuilder(tableName);

    const filterFields =
      include && Object.keys(include).length > 0 ? include : rest;

    // Loop through the filter object to dynamically build the query
    for (const [property, value] of Object.entries(filterFields)) {
      if (value === undefined || value === null) continue;
      const normalizedValue = Array.isArray(value) ? value : [value];

      if (normalizedValue.length === 0) continue;

      query = query.andWhere(`${tableName}.${property} IN (:...${property})`, {
        [property]: normalizedValue,
      });
    }

    if (columnKeys && columnKeys.length > 0) {
      query = query.select(
        columnKeys.map((col) => `${tableName}.${String(col)}`),
      );
    }

    if (orderBy && Object.keys(orderBy).length > 0) {
      let isFirst = true;
      for (const [column, direction] of Object.entries(orderBy)) {
        if (isFirst) {
          query = query.orderBy(`${tableName}.${column}`, direction);
          isFirst = false;
        } else {
          query = query.addOrderBy(`${tableName}.${column}`, direction);
        }
      }

      const cursorCol = Object.keys(orderBy)[0];
      if (greaterThan !== undefined) {
        query = query.andWhere(`${tableName}.${cursorCol} > :cursorVal`, {
          cursorVal: greaterThan,
        });
      }
      if (lessThan !== undefined) {
        query = query.andWhere(`${tableName}.${cursorCol} < :cursorVal`, {
          cursorVal: lessThan,
        });
      }
      if (ge !== undefined) {
        query = query.andWhere(`${tableName}.${cursorCol} >= :cursorVal`, {
          cursorVal: ge,
        });
      }
      if (le !== undefined) {
        query = query.andWhere(`${tableName}.${cursorCol} <= :cursorVal`, {
          cursorVal: le,
        });
      }
    }

    if (limit && limit > 0) {
      query = query.limit(limit);
    }

    // Execute the query and fetch the results
    const dbEntities = await query.getMany();
    return dbEntities;
  }

  async deleteMany(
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

  getInstance(data: IEntityCreateDto<T>, entityManager?: EntityManager): T {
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
    const updatedEntity = await this.getByFilter(
      { id: [id] } as IEntityFilterData<T>,
      entityManager,
    );
    return updatedEntity[0];
  }
}
