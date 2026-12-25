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

    // the previously stored invoice object key, e.g. "invoices/<file>.pdf"
    const oldInvoiceUrl = currentEntity.invoiceUrl;
    const invoicesPrefix = this.supabaseService.invoicesFolderPath;
    const oldInvoiceFileName =
      oldInvoiceUrl && oldInvoiceUrl.startsWith(invoicesPrefix)
        ? oldInvoiceUrl.slice(invoicesPrefix.length)
        : '';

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

    const invoiceName = this.billingDocumentService.buildInvoiceFileName(
      clientEntity.name,
      currentEntity.invoiceNo,
      new Date(),
    );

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

    // Only delete the previous PDF if it is a different object from the one
    // just uploaded and no other bill still references that object key.
    if (oldInvoiceFileName && oldInvoiceFileName !== invoiceName) {
      try {
        const billsUsingOldInvoice = await this.billingService
          .getRepository(manager)
          .getByFilter({ invoiceUrl: [oldInvoiceUrl!] }, manager);
        if (billsUsingOldInvoice.every((bill) => bill.id === id)) {
          await this.supabaseService.deleteExistingInvoice(oldInvoiceFileName);
        }
      } catch (error) {
        console.error('Failed to delete previous invoice PDF', error);
      }
    }

    return {
      billingEntity: { ...updatedBilling, invoiceUrl: uploadedFileUrl },
      billingLineItems: allBillingLineItems,
    };
  }
}
