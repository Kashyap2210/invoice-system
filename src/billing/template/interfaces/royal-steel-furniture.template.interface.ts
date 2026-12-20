// const templateDataForInvoice = {
//       billNo: billingEntity.invoiceNo,
//       date: format(new Date(), 'dd-MM-yyyy'),
//       clientName: clientEntity.name,
//       totalAmount: billingEntity.totalAmount,
//       tenureUnit: billingEntity.billingRateTenure,
//     };

export interface IRoyalSteelFurnitureInvoicePDFTemplateData {
  billNo: string;
  date: string; // formatted as 'dd-MM-yyyy'
  clientName: string;
  totalAmount: number;
  tenureUnit: string; // e.g., 'monthly', 'yearly', etc.
  rateLabel: string;
  tenureLabel: string;
  accountNo: string;
  ifscCode: string;
  startDate: string;
  endDate: string;
  gstNo?: string;
  discount?: number;
  netBillingAmount?: number;
}
