import { BillingActionEnum } from "../enums/billing.action.enum";
import { BillingStatusEnum } from "../enums/billing.status.enum";

export type IBillingFlow = {
  [K in BillingActionEnum]: {
    return: () => BillingStatusEnum;
  };
};
