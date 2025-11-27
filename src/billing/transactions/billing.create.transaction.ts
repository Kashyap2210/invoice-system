import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { BaseTransaction } from '@src/helpers/base.transaction';
import {
  BillingStatusEnum,
  IBillingEntity,
  IBillingLineItemEntity,
  IInvoiceSequenceEntity,
} from 'invoice-system-common';
import { DataSource, EntityManager } from 'typeorm';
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
  ) {
    super(dataSource);
  }

  protected async execute(
    data: IBillingCreateTransactionInput,
    manager: EntityManager,
  ): Promise<IBillingUpdateTransactionOutput> {
    const { currentUser, dto, clientEntity, organizationEntity } = data;
    const { lineItems, ...billingDto } = dto;

    // create the invoice sequence entity
    const invoiceSequenceEntity: IInvoiceSequenceEntity =
      await this.invoiceSequenceService.createInvoiceSequenceEntity(
        {},
        currentUser,
        manager,
      );
    if (!invoiceSequenceEntity || !invoiceSequenceEntity.invoiceNo) {
      throw new BadRequestException({
        key: 'invoiceNo',
        message: ' Invoice number is required to generate an invoice',
      });
    }

    // create the billing instance
    const billingInstance = await this.billingService.getInstanceBase(
      {
        ...billingDto,
        accountNumber: organizationEntity.accountNumber,
        ifscCode: organizationEntity.ifscCode,
        gstNumber: organizationEntity.gstNumber,
        status: BillingStatusEnum.PENDING_APPROVAL,
      },
      manager,
    );
    billingInstance.createdBy = billingInstance.updatedBy = currentUser.id;

    // set invoice name, invoice no
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const invoiceName = `invoice-${invoiceSequenceEntity.invoiceNo}-${timestamp}.pdf`;

    // set the url and update the billing entity
    billingInstance.invoiceUrl = `invoices/${invoiceName}`;
    billingInstance.invoiceNo = invoiceSequenceEntity.invoiceNo;

    const billingEntity: IBillingEntity = await this.billingService.createBase(
      billingInstance,
      manager,
    );

    // create the billing line item entities with billingId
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

    billingInstance.netBillingAmount = billingInstance.totalAmount;

    // console.log('billingEntityInstance', billingEntity);
    // console.log('billingLineItems', billingLineItems);

    // upload the document in supabase and get the signedUrl
    const uploadedFileUrl: string = await this.billingService.uploadBillPdf(
      currentUser,
      billingEntity,
      billingLineItems,
      invoiceName,
      clientEntity,
    );

    billingEntity.invoiceUrl = uploadedFileUrl;
    return {
      billingEntity: billingEntity,
      billingLineItems: billingLineItems,
    };
  }
}
