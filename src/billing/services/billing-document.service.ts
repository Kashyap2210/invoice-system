import { BadRequestException, Injectable } from '@nestjs/common';
import { DocumentService } from '@src/document/services/document.service';
import { SupabaseService } from '@src/document/services/supabase.service';
import { OrganizationService } from '@src/organization/service/organization.service';
import { format } from 'date-fns';
import {
  BillingRateTenureEnum,
  DateUtils,
  getDecimalNoUptoNPlaces,
  IBillingEntity,
  IBillingLineItemEntity,
  IClientEntity,
  IOrganizationEntity,
  IUserEntity,
  TemplateNameEnum,
} from 'invoice-system-common';
import { EntityManager } from 'typeorm';
import { IRoyalSteelFurnitureInvoicePDFTemplateData } from '../template/interfaces/royal-steel-furniture.template.interface';

@Injectable()
export class BillingDocumentService {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly documentService: DocumentService,
    private readonly organizationService: OrganizationService,
  ) {}

  buildInvoiceFileName(
    clientName: string,
    invoiceNo: string,
    billDate: Date = new Date(),
  ): string {
    const safeClientName =
      (clientName || 'Client')
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_\-]/g, '')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '') || 'Client';

    const safeInvoiceNo = (invoiceNo || '')
      .trim()
      .replace(/[^a-zA-Z0-9_\-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');

    const ddmmyy = format(billDate, 'ddMMyy');
    return [safeClientName, safeInvoiceNo || 'Draft', ddmmyy]
      .filter(Boolean)
      .join('_')
      .concat('.pdf');
  }

  prepareTemplateData(
    billingEntity: IBillingEntity,
    billingLineItems: IBillingLineItemEntity[],
    clientEntity: IClientEntity,
    organization: IOrganizationEntity,
  ): IRoyalSteelFurnitureInvoicePDFTemplateData {
    const isHourly =
      billingEntity.billingRateTenure === BillingRateTenureEnum.HOURLY;
    const isDaily =
      billingEntity.billingRateTenure === BillingRateTenureEnum.DAILY;

    const lineItemsSummary = billingLineItems.map((item) => ({
      quantity: item.quantity,
      description: item.description,
      rate: item.rateAmount,
      tenure: isHourly ? item.tenureValue : item.normalizedTenureInDays,
      amount: getDecimalNoUptoNPlaces(item.totalAmount),
    }));

    const templateDataForInvoice: IRoyalSteelFurnitureInvoicePDFTemplateData = {
      billNo: billingEntity.invoiceNo,
      date: format(new Date(), 'dd-MM-yyyy'),
      clientName: clientEntity.name,
      totalAmount: getDecimalNoUptoNPlaces(billingEntity.totalAmount),
      tenureUnit: isHourly ? 'hourly' : isDaily ? 'daily' : 'monthly',
      rateLabel: isHourly
        ? 'Rate (Per Hour)'
        : isDaily
          ? 'Rate (Per Day)'
          : 'Rate (Per Month)',
      tenureLabel: isHourly ? 'Tenure (Hours)' : 'Tenure (Days)',
      organizationName: organization.name,
      address: this.normalizeAddress(organization.address),
      city: organization.city,
      zipcode: organization.zipcode,
      state: organization.state,
      country: organization.country,
      primaryContactNo: organization.primaryContactNo,
      secondaryContactNo: organization.secondaryContactNo,
      email: organization.email,
      accountNo: organization.accountNumber,
      ifscCode: organization.ifscCode,
      gstNo: organization.gstNumber,
      discount: billingEntity.discount > 0 ? billingEntity.discount : 0,
      netBillingAmount:
        billingEntity.discount > 0
          ? getDecimalNoUptoNPlaces(billingEntity.netBillingAmount)
          : getDecimalNoUptoNPlaces(billingEntity.totalAmount),
      startDate: new DateUtils().formatDateDDMMYYYY(billingEntity.startDate),
      endDate: new DateUtils().formatDateDDMMYYYY(billingEntity.endDate),
      lineItemsSummary,
    };

    return templateDataForInvoice;
  }

  private normalizeAddress(address?: string): string {
    if (!address) {
      return '';
    }

    try {
      const parsedAddress: unknown = JSON.parse(address);
      return typeof parsedAddress === 'string' ? parsedAddress : address;
    } catch {
      return address;
    }
  }

  async uploadBillPdf(
    currentUser: IUserEntity,
    billingEntity: IBillingEntity,
    billingLineItems: IBillingLineItemEntity[],
    invoiceName: string,
    clientEntity: IClientEntity,
    entityManager?: EntityManager,
  ): Promise<string> {
    // prepare the templateData

    // give the template name from organization entity
    const [currentUsersOrganization]: IOrganizationEntity[] =
      await this.organizationService.search(
        {
          id: [currentUser.organizationId],
        },
        entityManager,
      );
    if (!currentUsersOrganization) {
      throw new BadRequestException({
        key: 'organization',
        message: `Organization with id: ${currentUser.organizationId} does not exists please verify the details.`,
      });
    }

    const templateData = this.prepareTemplateData(
      billingEntity,
      billingLineItems,
      clientEntity,
      currentUsersOrganization,
    );

    // get the generated pdf document as buffer
    const buffer: Buffer<ArrayBufferLike> =
      await this.documentService.generatePdfDocument(
        templateData,
        TemplateNameEnum.ROYAL_STEEL_FURNITURE,
      );

    // upload the document in supabase and get the signedUrl
    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );
    return uploadedFileUrl;
  }
}
