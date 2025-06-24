import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TemplateNameEnum } from '@src/document/enums/template.enum';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { BillingLineItemsActionEnum } from '../enums/billing-line-items-action.enum';
import { BillingActionEnum } from '../enums/billing.action.enum';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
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
  private folderName: string;
  constructor(
    @Inject(DataSource) dataSource: DataSource,
    @Inject(forwardRef(() => BillingService))
    private readonly billingService: BillingService,
    private readonly billingRepository: BillingRepository,
    private readonly billingLineItemService: BillingLineItemService,
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,
    private readonly configService: ConfigService,
  ) {
    super(dataSource);
    const folderNameFromEnv = this.configService.get<string>(
      'SUPABASE_FOLDER_NAME',
    );

    if (!folderNameFromEnv) {
      throw new BadRequestException({
        key: 'foldername',
        message: `Cannot load enviornment variables. Please try again later.`,
      });
    }

    this.folderName = folderNameFromEnv;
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

    if (dto.action === BillingActionEnum.CANCEL) {
      const invoiceName = `invoice-${currentEntity.invoiceNo}.pdf`;
      // Before uploading new document we need to delete old document
      await this.supabaseService.deleteExistingDocument(
        this.folderName,
        invoiceName,
      );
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
      console.log('item', item);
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

    const invoiceName = `invoice-${updatedBilling.invoiceNo}.pdf`;

    // Before uploading new document we need to delete old document
    await this.supabaseService.deleteExistingDocument(
      this.folderName,
      invoiceName,
    );

    // upload the document and return a signed copy
    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );

    updatedBilling.invoiceUrl = uploadedFileUrl;

    return {
      billingEntity: updatedBilling,
      billingLineItems: allBillingLineItems,
    };
  }
}
