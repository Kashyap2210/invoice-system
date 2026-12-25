import { BadRequestException, Injectable } from '@nestjs/common';
import { BillingLineItemEntity } from '@src/billing/entities/billing-line-item.entity';
import { BillingEntity } from '@src/billing/entities/billing.entity';
import { BillingLineItemService } from '@src/billing/services/billing-line-item.service';
import { BillingService } from '@src/billing/services/billing.service';
import { InvoiceSequenceService } from '@src/billing/services/invoice-sequence.service';
import { ClientEntity } from '@src/client/entities/client.entity';
import { ClientService } from '@src/client/services/client.service';
import { CategoryEntity } from '@src/inventory/entities/category.entity';
import { InventoryEntity } from '@src/inventory/entities/inventory.entity';
import { CategoryService } from '@src/inventory/services/category.service';
import { InventoryService } from '@src/inventory/services/inventory.service';
import { OrganizationEntity } from '@src/organization/entities/organization.entity';
import { OrganizationService } from '@src/organization/service/organization.service';
import { RateEntity } from '@src/rate/entities/rate.entity';
import { RateService } from '@src/rate/services/rate.service';
import { UserEntity } from '@src/user/entities/user.entity';
import { UserService } from '@src/user/service/user.service';
import { EntityList } from 'invoice-system-common';
import { BaseService } from './base.service';

export type EntityListServiceMapping = {
  [EntityList.BILLING]: BillingService;
  [EntityList.BILLING_LINE_ITEM]: BillingLineItemService;
  [EntityList.INVOICE_SEQUENCE_ENTITY]: InvoiceSequenceService;
  [EntityList.CATEGORY]: CategoryService;
  [EntityList.CLIENT]: ClientService;
  [EntityList.INVENTORY]: InventoryService;
  [EntityList.ORGANIZATION]: OrganizationService;
  [EntityList.RATE]: RateService;
  [EntityList.USER]: UserService;
};

export type EntityListEntityMapping = {
  [EntityList.BILLING]: BillingEntity;
  [EntityList.BILLING_LINE_ITEM]: BillingLineItemEntity;
  [EntityList.CATEGORY]: CategoryEntity;
  [EntityList.CLIENT]: ClientEntity;
  [EntityList.INVENTORY]: InventoryEntity;
  [EntityList.ORGANIZATION]: OrganizationEntity;
  [EntityList.RATE]: RateEntity;
  [EntityList.USER]: UserEntity;
};

@Injectable()
export class RegistryService {
  serviceRegistry = new Map<EntityList, BaseService<EntityList>>();

  set<T extends EntityList>(entityName: T, service: BaseService<T>) {
    if (!this.serviceRegistry.get(entityName)) {
      this.serviceRegistry.set(entityName, service);
      console.log(`Registering service for ${entityName}.`);
    } else {
      throw new BadRequestException({
        key: 'entityName',
        message: `${entityName}'s service already exists in the service registry.`,
      });
    }
  }

  get<T extends EntityList>(entityName: T): BaseService<T> {
    const service = this.serviceRegistry.get(entityName);
    if (!service) {
      throw new BadRequestException({
        key: 'entityName',
        message: `Service for ${entityName} not found.`,
      });
    }
    return service as BaseService<T>;
  }
}
