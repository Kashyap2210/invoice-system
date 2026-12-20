import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  BillingLineItemStatusEnum,
  IBillingEntity,
  IBillingLineItemEntity,
} from 'invoice-system-common';
import { DataSource, EntityManager } from 'typeorm';
import { BillingDocumentService } from '../services/billing-document.service';
import { BillingLineItemService } from '../services/billing-line-item.service';
import { BillingService } from '../services/billing.service';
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
    private readonly billingLineItemService: BillingLineItemService,
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,

    private readonly billingDocumentService: BillingDocumentService,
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

    // this is the file i have to delete
    const currentEntityInvoiceFileName = currentEntity.invoiceUrl?.split('/');

    const updatedBillingLineItems: IBillingLineItemEntity[] = [];
    const lineItemsToDelete =
      dto.lineItems?.filter(
        (item) => item.action === BillingLineItemsActionEnum.DELETE && item.id,
      ) ?? [];

    if (dto.action === BillingActionEnum.CANCEL) {
      // Before uploading new document we need to delete old document
      const cancelledBilling: IBillingEntity =
        await this.billingService.updateByIdBase(
          id,
          { ...currentEntity, invoiceUrl: null, updatedBy: currentUser.id },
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
        await this.billingLineItemService.deleteByIdsBase(
          currentUser,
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

    if (lineItemsToDelete.length > 0) {
      await this.billingLineItemService.deleteByIdsBase(
        currentUser,
        lineItemsToDelete.map((item) => item.id as number),
        manager,
      );
    }

    // line items are updated from above
    const { lineItems, action, ...rest } = dto;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const invoiceName = `invoice-${currentEntity.invoiceNo}-${timestamp}.pdf`;

    let updatedBilling = {} as IBillingEntity;
    const dtoKeys = Object.keys(rest).filter((key) => dto[key] !== undefined);
    if (dtoKeys.length === 1 && rest.status) {
      updatedBilling = await this.billingService.updateByIdBase(
        id,
        {
          ...rest,
          updatedBy: currentUser.id,
          invoiceNo: currentEntity.invoiceNo,
          invoiceUrl: `invoices/${invoiceName}`,
        },
        manager,
      );
    } else {
      const totalAmount = rest.totalAmount ?? currentEntity.totalAmount;
      const discount = rest.discount ?? currentEntity.discount ?? 0;

      updatedBilling = await this.billingService.updateByIdBase(
        id,
        {
          ...currentEntity,
          ...rest,
          invoiceNo: currentEntity.invoiceNo,
          netBillingAmount: totalAmount - (totalAmount * discount) / 100,
          invoiceUrl: `invoices/${invoiceName}`,
          updatedBy: currentUser.id,
        },
        manager,
      );
    }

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

    // const templateData = await this.billingDocumentService.prepareTemplateData(
    //   updatedBilling,
    //   allBillingLineItems,
    //   clientEntity,
    //   organizationEntity,
    // );
    // const templateName: string = TemplateNameEnum.ROYAL_STEEL_FURNITURE;

    // const buffer: Buffer<ArrayBufferLike> =
    //   await this.documentService.generatePdfDocument(
    //     templateData,
    //     templateName,
    //   );

    // // upload the document and return a signed copy
    // const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
    //   buffer,
    //   invoiceName,
    // );

    const uploadedFileUrl: string =
      await this.billingDocumentService.uploadBillPdf(
        currentUser,
        updatedBilling,
        allBillingLineItems,
        invoiceName,
        clientEntity,
        manager,
      );

    if (
      currentEntityInvoiceFileName &&
      currentEntityInvoiceFileName.length > 0
    ) {
      await this.supabaseService.deleteExistingInvoice(
        currentEntityInvoiceFileName[1],
      );
    }

    return {
      billingEntity: { ...updatedBilling, invoiceUrl: uploadedFileUrl },
      billingLineItems: allBillingLineItems,
    };
  }
}
