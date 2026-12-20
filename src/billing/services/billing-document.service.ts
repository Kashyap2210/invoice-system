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

  async prepareTemplateData(
    billingEntity: IBillingEntity,
    billingLineItems: IBillingLineItemEntity[],
    clientEntity: IClientEntity,
    organization: IOrganizationEntity,
  ): Promise<IRoyalSteelFurnitureInvoicePDFTemplateData> {
    const isHourly =
      billingEntity.billingRateTenure === BillingRateTenureEnum.HOURLY;
    const isDaily =
      billingEntity.billingRateTenure === BillingRateTenureEnum.DAILY;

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
    };

    const lineItemsSummary = billingLineItems.map((item) => ({
      quantity: item.quantity,
      description: item.description,
      rate: item.rateAmount,
      tenure: isHourly ? item.tenureValue : item.normalizedTenureInDays,
      amount: getDecimalNoUptoNPlaces(item.totalAmount),
    }));

    templateDataForInvoice['lineItemsSummary'] = lineItemsSummary;

    // throw new Error('Error');

    return templateDataForInvoice;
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

    const templateData = await this.prepareTemplateData(
      billingEntity,
      billingLineItems,
      clientEntity,
      currentUsersOrganization,
    );

    // console.log('currentUsersOrganization', currentUsersOrganization);
    const templateName: TemplateNameEnum | undefined =
      currentUsersOrganization.templateName;
    if (!templateName) {
      throw new BadRequestException({
        key: 'templateName',
        message: `No invoice template exists for organization with name: ${currentUsersOrganization.name}.`,
      });
    }

    // get the generated pdf document as buffer
    const buffer: Buffer<ArrayBufferLike> =
      await this.documentService.generatePdfDocument(
        templateData,
        templateName,
      );

    // upload the document in supabase and get the signedUrl
    const uploadedFileUrl: string = await this.supabaseService.uploadInvoice(
      buffer,
      invoiceName,
    );
    return uploadedFileUrl;
  }
}
