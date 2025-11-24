import { Inject, OnModuleInit } from '@nestjs/common';
import {
  EntityList,
  EntityType,
  IEntityCreateDto,
} from 'invoice-system-common';
import { DataSource, DeepPartial, EntityManager } from 'typeorm';
import { RegistryService } from './registry.service';

export class BaseService<T extends EntityList> implements OnModuleInit {
  constructor(
    protected readonly entityName: T,
    protected readonly entityClass: new () => EntityType<T>, // <-- REQUIRED
  ) {}

  @Inject()
  registryService: RegistryService;

  @Inject(DataSource)
  private dataSource: DataSource;

  onModuleInit() {
    this.registryService.set(this.entityName, this);
  }

  getEntityManager(entityManager?: EntityManager) {
    return entityManager ?? this.dataSource.manager;
  }

  async getInstanceBase(
    data: IEntityCreateDto<EntityType<T>>,
    entityManager?: EntityManager,
  ): Promise<EntityType<T>> {
    const Repo = this.getEntityManager(entityManager).getRepository(
      this.entityClass,
    );

    return Repo.create(data as DeepPartial<EntityType<T>>);
  }
}
