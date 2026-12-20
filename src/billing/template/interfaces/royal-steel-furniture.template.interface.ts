export interface IRoyalSteelFurnitureInvoicePDFTemplateData {
  billNo: string;
  date: string;
  clientName: string;
  totalAmount: number;
  tenureUnit: string;
  rateLabel: string;
  tenureLabel: string;
  organizationName: string;
  address: string;
  city?: string;
  zipcode?: string;
  state?: string;
  country?: string;
  primaryContactNo: string;
  secondaryContactNo?: string;
  email?: string;
  accountNo?: string;
  ifscCode?: string;
  gstNo?: string;
  startDate: string;
  endDate: string;
  discount?: number;
  netBillingAmount?: number;
  lineItemsSummary: {
    quantity: number;
    description: string;
    rate: number;
    tenure: number;
    amount: number;
  }[];
}
