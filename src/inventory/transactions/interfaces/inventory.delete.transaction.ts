import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { InventoryRepository } from '@src/inventory/repositories/inventory.repository';
import { RateService } from '@src/rate/services/rate.service';
import { DataSource, EntityManager } from 'typeorm';
import {
  IInventoryDeleteTransactionInput,
  IInventoryDeleteTransactionOutput,
} from './inventory.delete.transaction.interface';

@Injectable()
export class InventoryDeleteTransaction extends BaseTransaction<
  IInventoryDeleteTransactionInput,
  IInventoryDeleteTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,

    @Inject(forwardRef(() => RateService))
    private readonly rateService: RateService,
    private readonly inventoryRepository: InventoryRepository,
  ) {
    super(dataSource);
  }
  protected async execute(
    data: IInventoryDeleteTransactionInput,
    manager: EntityManager,
  ): Promise<IInventoryDeleteTransactionOutput> {
    const { currentUser, id } = data;

    await this.rateService.deleteRateByFilters(
      currentUser,
      { inventoryId: [id] },
      manager,
    );

    return this.inventoryRepository.deleteById(id, manager);
  }
}
