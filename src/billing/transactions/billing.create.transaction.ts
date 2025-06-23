import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { TemplateNameEnum } from '@src/document/enums/template.enum';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { IBillingEntity } from '../interfaces/billing.entity.interface';
import { IInvoiceSequenceEntity } from '../interfaces/invoice-sequence.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingService } from '../services/billing.service';
import { InvoiceSequenceService } from '../services/invoice-sequence.service';
import {
  IBillingCreateTransactionInput,
  IBillingCreateTransactionOutput as IBillingUpdateTransactionOutput,
} from './interface/billing-create.transaction.interface';

@Injectable()
export class BillingCreateTransaction extends BaseTransaction<
  IBillingCreateTransactionInput,
  IBillingUpdateTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,

    @Inject(forwardRef(() => BillingService))
    private readonly billingService: BillingService,
    private readonly billingRepository: BillingRepository,
    private readonly invoiceSequenceService: InvoiceSequenceService,
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IBillingCreateTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingUpdateTransactionOutput> {
    const { currentUser, dto } = data;
    const { lineItems, ...billingDto } = dto;

    const invoiceSequenceEntity: IInvoiceSequenceEntity =
      await this.invoiceSequenceService.createInvoiceSequenceEntity(
        {},
        currentUser,
        manager,
      );

    const billingInstance = this.billingRepository.getInstance(
      { ...billingDto, createdBy: currentUser.id },
      manager,
    );

    if (!invoiceSequenceEntity || !invoiceSequenceEntity.invoiceNo) {
      throw new BadRequestException({
        key: 'invoiceNo',
        message: ' Invoice number is required to generate an invoice',
      });
    }
    billingInstance.invoiceNo = invoiceSequenceEntity.invoiceNo;
    billingInstance.invoiceUrl = '';

    const billingEntity: IBillingEntity = await this.billingRepository.create(
      billingInstance,
      manager,
    );

    let billingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      billingLineItems =
        await this.billingService.getCreatedBillingLineItemEntities(
          currentUser,
          dto,
          billingEntity,
          manager,
        );
    }

    const templateData = await this.billingService.prepareTemplateData(
      billingEntity,
      billingLineItems,
    );
    const templateName: string = TemplateNameEnum.ROYAL_STEEL_FURNITURE;

    const buffer: Buffer<ArrayBufferLike> =
      await this.documentService.generatePdfDocument(
        templateData,
        templateName,
      );

    const invoiceName = `invoice-${invoiceSequenceEntity.invoiceNo}.pdf`;

    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );

    billingEntity.invoiceUrl = `invoices/${invoiceName}`;

    const updatedBillingEntity: IBillingEntity =
      await this.billingRepository.updateById(
        billingEntity.id,
        { ...billingEntity },
        manager,
      );
    updatedBillingEntity.invoiceUrl = uploadedFileUrl;

    return {
      billingEntity: updatedBillingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
