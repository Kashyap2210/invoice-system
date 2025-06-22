import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { BaseTransaction } from '@src/helpers/base.transaction';
import { DataSource, EntityManager } from 'typeorm';
import { IBillingLineItemEntity } from '../interfaces/billing-line-item.entity.interface';
import { BillingRepository } from '../repositories/billing.repository';
import { BillingLineItemService } from '../services/billing-line-item.service';
import { InvoiceSequenceService } from '../services/invoice-sequence.service';
import {
  IBillingCreateTransactionInput,
  IBillingCreateTransactionOutput as IBillingUpdateTransactionOutput,
} from './interface/billing-create.transaction.interface';
import { BillingRateTenureEnum } from '../enums/tenure.enum';

@Injectable()
export class BillingCreateTransaction extends BaseTransaction<
  IBillingCreateTransactionInput,
  IBillingUpdateTransactionOutput
> {
  constructor(
    @Inject(DataSource) dataSource: DataSource,
    private readonly billingRepository: BillingRepository,
    private readonly billingLineItemService: BillingLineItemService,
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

    const templateData = {
      items: [
        { quantity: 15, description: 'Office Chairs', rate: 600, amount: 9000 },
        {
          quantity: 10,
          description: 'Wooden Desks',
          rate: 1200,
          amount: 12000,
        },
        { quantity: 5, description: 'Bookshelves', rate: 850, amount: 4250 },
        {
          quantity: 8,
          description: 'Filing Cabinets',
          rate: 950,
          amount: 7600,
        },
        {
          quantity: 20,
          description: 'Visitor Chairs',
          rate: 400,
          amount: 8000,
        },
        {
          quantity: 2,
          description: 'Conference Tables',
          rate: 5000,
          amount: 10000,
        },
      ],
      total: 50850,
    };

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

    billingInstance.invoiceUrl = `invoices/${fileName}`;

    console.log('billingInstance', billingInstance);

    const billingEntity = await this.billingRepository.create(
      billingInstance,
      manager,
    );
    // console.log('billingEntity', billingEntity);

    let billingLineItems: IBillingLineItemEntity[] = [];
    if (dto.lineItems && dto.lineItems.length > 0) {
      console.log('dto.lineItems', dto.lineItems);

      billingLineItems =
        await this.billingLineItemService.createBillingLineItemBulk(
          currentUser,
          dto.lineItems.map((item) => ({
            ...item,
            billId: billingEntity.id,
            tenureValue: item.tenureValue,
            normalizedTenureInDays:
              billingEntity.billingRateTenure === BillingRateTenureEnum.DAILY
                ? item.tenureValue
                : item.tenureValue * 30,
            totalAmount: item.tenureValue * item.rateAmount * item.quantity, // when tenure value is monthly then rate amount will also be monthly and hence same calculation is used
          })),
          billingEntity.id,
          dto.clientId,
          manager,
        );
      // console.log('billingLineItems', billingLineItems);
    }
    return {
      billingEntity: billingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
