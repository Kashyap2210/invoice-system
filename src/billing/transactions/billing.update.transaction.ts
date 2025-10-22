import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import { BillingService } from '../services/billing.service';
import {
  IBillingUpdateTransactionInput,
  IBillingUpdateTransactionOutput,
} from './interface/billing-update.transaction.interface';
import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  BillingLineItemStatusEnum,
  IBillingEntity,
  IBillingLineItemEntity,
  TemplateNameEnum,
} from 'invoice-system-common';

@Injectable()
export class BillingUpdateTransaction extends BaseTransaction<
  IBillingUpdateTransactionInput,
  IBillingUpdateTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,
    @Inject(forwardRef(() => BillingService))
    private readonly billingService: BillingService,
    private readonly billingRepository: BillingRepository,
    private readonly billingLineItemService: BillingLineItemService,
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IBillingUpdateTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingUpdateTransactionOutput> {
    const {
      id,
      currentUser,
      dto,
      currentEntity,
      billingLineItemsToCreate,
      billingLineItemsToUpdate,
      clientEntity,
      organizationEntity,
    } = data;

    const updatedBillingLineItems: IBillingLineItemEntity[] = [];

    if (dto.action === BillingActionEnum.CANCEL) {
      // Before uploading new document we need to delete old document
      const cancelledBilling: IBillingEntity =
        await this.billingRepository.updateById(
          id,
          { ...currentEntity, invoiceUrl: null },
          manager,
        );

      const existingLineItems: IBillingLineItemEntity[] =
        await this.billingLineItemService.searchBillingLineItems(
          currentUser,
          {
            billId: [id],
          },
          manager,
        );

      // when billing entity is cancelled then line items are deleted
      if (existingLineItems.length > 0) {
        await this.billingLineItemService.deleteManyBillingLineItemsById(
          existingLineItems.map((mapping) => mapping.id),
          manager,
        );
      }

      return {
        billingEntity: cancelledBilling,
        billingLineItems: [],
      };
    }

    if (billingLineItemsToCreate && billingLineItemsToCreate.length > 0) {
      await this.billingLineItemService.createBillingLineItemBulk(
        currentUser,
        billingLineItemsToCreate,
        currentEntity.id,
        currentEntity.clientId,
        manager,
      );
    }

    for (const item of billingLineItemsToUpdate) {
      const updatedEntity =
        await this.billingLineItemService.updateBillingLineItem(
          currentUser,
          item.id,
          {
            ...item,
            action: BillingLineItemsActionEnum.UPDATE,
          },
          currentEntity.id,
          currentEntity.clientId,
          manager,
        );
      updatedBillingLineItems.push(updatedEntity);
    }

    // line items are updated from above
    const { lineItems, action, ...rest } = dto;
    const updatedBilling = await this.billingRepository.updateById(
      id,
      {
        ...currentEntity,
        ...rest,
        netBillingAmount:
          rest.totalAmount ??
          currentEntity.totalAmount -
            (rest.discount * (rest.totalAmount ?? currentEntity.totalAmount)) /
              100,
        updatedBy: currentUser.id,
      },
      manager,
    );
    const allBillingLineItems: IBillingLineItemEntity[] =
      await this.billingLineItemService.searchBillingLineItems(
        currentUser,
        {
          billId: [id],
          status: [
            BillingLineItemStatusEnum.ACTIVE,
            BillingLineItemStatusEnum.UPDATED,
          ],
        },
        manager,
      );

    const templateData = await this.billingService.prepareTemplateData(
      updatedBilling,
      allBillingLineItems,
      clientEntity,
      organizationEntity,
    );
    const templateName: string = TemplateNameEnum.ROYAL_STEEL_FURNITURE;

    const buffer: Buffer<ArrayBufferLike> =
      await this.documentService.generatePdfDocument(
        templateData,
        templateName,
      );

    const invoiceName = `invoice-${updatedBilling.invoiceNo}.pdf`;

    // upload the document and return a signed copy
    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );

    // updatedBilling.invoiceUrl = uploadedFileUrl;
    updatedBilling.invoiceUrl = [
      ...(updatedBilling.invoiceUrl?.split(',') ?? []),
      uploadedFileUrl,
    ].join(',');

    return {
      billingEntity: updatedBilling,
      billingLineItems: allBillingLineItems,
    };
  }
}
