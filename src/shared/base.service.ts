import { BadRequestException, Inject, OnModuleInit } from '@nestjs/common';
import {
  EntityList,
  EntityType,
  IEntityCreateDto,
  IEntityFilterData,
  IEntityFilterSearchData,
  IEntityUpdateDto,
  ISearchV2Response,
  IUserEntity,
} from 'invoice-system-common';
import { DataSource, EntityManager } from 'typeorm';
import { EntityManagerBaseService } from './entity.base.manager';
import { RegistryService } from './registry.service';

export type IEntityRelationConfig<
  TSource,
  K extends EntityList = EntityList,
> = {
  mappingProperties: (keyof TSource)[];
  searchProperty: keyof EntityType<K>;
};

export type IEntityConfig<T> = {
  [K in EntityList]?: IEntityRelationConfig<T, K>;
};

export abstract class BaseService<T extends EntityList>
  implements OnModuleInit
{
  constructor(protected readonly entityName: T) {}

  @Inject()
  registryService: RegistryService;

  @Inject(DataSource)
  private dataSource: DataSource;

  onModuleInit() {
    this.registryService.set(this.entityName, this);
  }

  getServicesFromRegistry<K extends EntityList>(entities: K[]) {
    const response: Map<K, BaseService<K>> = new Map();
    for (const entity of entities) {
      const service = this.registryService.get(entity);
      response.set(entity, service);
    }

    return response;
  }

  abstract getRepository(
    entityManager?: EntityManager,
  ): EntityManagerBaseService<EntityType<T>>;

  getEntityConfig(): IEntityConfig<EntityType<T>> {
    return {};
  }

  getEntityManager(entityManager?: EntityManager) {
    return entityManager ?? this.dataSource.manager;
  }

  async getInstanceBase(
    currentUser: IUserEntity,
    data: IEntityCreateDto<EntityType<T>>,
    entityManager?: EntityManager,
  ): Promise<EntityType<T>> {
    const instance = await this.getRepository(entityManager).getInstance(data);
    instance.createdBy = instance.updatedBy = currentUser.id;
    return instance;
  }

  async createBase(
    entity: EntityType<T>,
    entityManager?: EntityManager,
  ): Promise<EntityType<T>> {
    return this.getRepository(entityManager).create(entity);
  }

  async updateByIdBase(
    id: number,
    dto: IEntityUpdateDto<EntityType<T>> & { updatedBy: number },
    entityManager?: EntityManager,
  ) {
    return this.getRepository(entityManager).updateById(id, dto, entityManager);
  }

  async deleteByIdsBase(
    currentUser: IUserEntity,
    ids: number[],
    entityManager?: EntityManager,
  ) {
    if (!currentUser) {
      throw new BadRequestException({
        key: 'currentUser',
        message: 'User is required',
      });
    }
    await this.getRepository(entityManager).validatePresence(
      'id',
      ids,
      'id',
      entityManager,
    );
    return this.getRepository(entityManager).deleteMany(ids, entityManager);
  }

  async searchV2(
    filter: IEntityFilterData<EntityType<T>>,
    currentUser: IUserEntity,
    entityManager?: EntityManager,
    skipCache: boolean = false,
  ): Promise<ISearchV2Response> {
    const {
      include: rawInclude = {},
      entities,
      relations,
      columnKeys,
      orderBy,
      limit,
      greaterThan,
      lessThan,
      ge,
      le,
      ...rest
    } = filter;

    const {
      entities: _ignoredEntities,
      relations: _ignoredRelations,
      columnKeys: _ignoredColumnKeys,
      orderBy: _ignoredOrderBy,
      limit: _ignoredLimit,
      greaterThan: _ignoredGreaterThan,
      lessThan: _ignoredLessThan,
      ge: _ignoredGe,
      le: _ignoredLe,
      ...include
    } = rawInclude as IEntityFilterData<EntityType<T>>;

    const mainResponse = {} as ISearchV2Response;
    const mainResults = await this.getRepository(entityManager).getByFilter(
      {
        include,
        ...rest,
        ...(greaterThan !== undefined ? { greaterThan } : undefined),
        ...(lessThan !== undefined ? { lessThan } : undefined),
        ...(ge !== undefined ? { ge } : undefined),
        ...(le !== undefined ? { le } : undefined),
        ...(columnKeys?.length ? { columnKeys } : undefined),
        ...(orderBy ? { orderBy } : undefined),
        ...(limit ? { limit } : undefined),
      } as IEntityFilterData<EntityType<T>>,
      entityManager,
    );
    mainResponse[this.entityName] = mainResults as ISearchV2Response[T];

    if (entities?.length) {
      await Promise.all(
        entities.map(async (entry) => {
          const results = await this.registryService
            .get(entry.name)
            .searchV2(
              this.buildSubSearchFilter(entry),
              currentUser,
              entityManager,
            );

          for (const [key, value] of Object.entries(results)) {
            // @ts-ignore — runtime key is a valid EntityList member
            mainResponse[key as EntityList] = value;
          }
        }),
      );
    }

    if (relations?.length) {
      const config = this.getEntityConfig();

      for (const entry of relations) {
        const relationConfig = config[entry.name];
        if (!relationConfig || !mainResults.length) continue;
        const { mappingProperties, searchProperty } = relationConfig;
        const fkValues = [
          ...new Set(
            mainResults
              .flatMap((r) =>
                mappingProperties.map(
                  (prop) =>
                    (r as unknown as Record<string, unknown>)[prop as string],
                ),
              )
              .filter((v) => v != null),
          ),
        ];
        if (!fkValues.length) continue;

        const nestedResponse = await this.registryService
          .get(entry.name)
          .searchV2(
            this.buildSubSearchFilter(entry, {
              key: searchProperty as string,
              values: fkValues,
            }),
            currentUser,
            entityManager,
          );

        for (const [key, value] of Object.entries(nestedResponse)) {
          // @ts-ignore — runtime key is a valid EntityList member
          mainResponse[key as EntityList] = value;
        }
      }
    }

    return mainResponse;
  }

  private buildSubSearchFilter(
    entry: IEntityFilterSearchData,
    scope?: { key: string; values: unknown[] },
  ): IEntityFilterData<EntityType<EntityList>> {
    const {
      include,
      entities,
      relations,
      columnKeys,
      orderBy,
      limit,
      greaterThan,
      lessThan,
      ge,
      le,
    } = entry;
    const OPERATOR_KEYS = ['greaterThan', 'lessThan', 'ge', 'le'];
    const sanitizedInclude = include
      ? Object.fromEntries(
          Object.entries(include).filter(
            ([k, v]) =>
              v !== undefined && v !== null && !OPERATOR_KEYS.includes(k),
          ),
        )
      : undefined;

    return {
      ...(sanitizedInclude ?? {}),
      ...(scope ? { [scope.key]: scope.values } : {}),
      ...(columnKeys?.length ? { columnKeys } : undefined),
      ...(orderBy ? { orderBy } : undefined),
      ...(limit ? { limit } : undefined),
      ...(entities?.length ? { entities } : undefined),
      ...(relations?.length ? { relations } : undefined),
      ...(greaterThan !== undefined ? { greaterThan } : undefined),
      ...(lessThan !== undefined ? { lessThan } : undefined),
      ...(ge !== undefined ? { ge } : undefined),
      ...(le !== undefined ? { le } : undefined),
    };
  }
}
