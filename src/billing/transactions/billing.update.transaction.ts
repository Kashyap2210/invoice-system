import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { TemplateNameEnum } from '@src/document/enums/template.enum';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import { BillingService } from '../services/billing.service';
import { InvoiceSequenceService } from '../services/invoice-sequence.service';
import {
  IBillingUpdateTransactionInput,
  IBillingUpdateTransactionOutput,
} from './interface/billing-update.transaction.interface';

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
    private readonly invoiceSequenceService: InvoiceSequenceService,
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
    } = data;

    const updatedBillingLineItems: IBillingLineItemEntity[] = [];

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
          item,
          currentEntity.id,
          currentEntity.clientId,
          manager,
        );
      updatedBillingLineItems.push(updatedEntity);
    }

    // line items are updated from above
    const { lineItems, ...rest } = dto;

    const updatedBilling = await this.billingRepository.updateById(
      id,
      { ...currentEntity, ...rest, updatedBy: currentUser.id },
      manager,
    );
    const allBillingLineItems: IBillingLineItemEntity[] =
      await this.billingLineItemService.searchBillingLineItems(
        currentUser,
        {
          billId: [id],
        },
        manager,
      );

    const templateData = await this.billingService.prepareTemplateData(
      updatedBilling,
      allBillingLineItems,
    );
    const templateName: string = TemplateNameEnum.ROYAL_STEEL_FURNITURE;

    const buffer: Buffer<ArrayBufferLike> =
      await this.documentService.generatePdfDocument(
        templateData,
        templateName,
      );

    // determine incoice name
    const invoiceSequence = await this.invoiceSequenceService.getByFilter(
      { billingId: [id] },
      manager,
    );
    const invoiceName = `invoice-${invoiceSequence[0].invoiceNo}.pdf`;

    // TODO: Before uploading new document we need to delete old document

    // this line uploads the document
    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );

    updatedBilling.invoiceUrl = uploadedFileUrl;

    return {
      billingEntity: updatedBilling,
      // billingLineItems: updatedBillingLineItems,
      billingLineItems: allBillingLineItems,
    };
  }
}
