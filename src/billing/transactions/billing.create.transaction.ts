import {
  forwardRef,
  BadRequestException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingService } from '../services/billing.service';
import { InvoiceSequenceService } from '../services/invoice-sequence.service';
import {
  IBillingCreateTransactionInput,
  IBillingCreateTransactionOutput as IBillingUpdateTransactionOutput,
} from './interface/billing-create.transaction.interface';
import { BillingActionEnum } from '../enums/billing.action.enum';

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

    const invoiceSequenceEntity =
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

    const billingEntity = await this.billingRepository.create(
      billingInstance,
      manager,
    );
    // console.log('billingEntity', billingEntity);

    let billingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      console.log('dto.lineItems', dto.lineItems);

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

    const templateName = 'royal-steel-furniture.template.html';

    const buffer = await this.documentService.generatePdfDocument(
      templateData,
      templateName,
    );
    console.log('buffer', buffer);

    const fileName = `invoice-${invoiceSequenceEntity.invoiceNo}.pdf`;
    console.log('fileName', fileName);

    const uploadedFileUrl = await this.supabaseService.uploadInvoice(
      buffer,
      fileName,
    );
    console.log('uploadedFilePath', uploadedFileUrl);

    billingEntity.invoiceUrl = `invoices/${fileName}`;

    console.log('billingEntity', billingEntity);

    await this.billingRepository.updateById(
      billingEntity.id,
      { ...billingEntity },
      manager,
    );

    return {
      billingEntity: billingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
