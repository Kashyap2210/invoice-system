import { BillingActionEnum } from '../enums/billing.action.enum';
import { BillingStatusEnum } from '../enums/billing.status.enum';
import { IBillingFlow } from '../interfaces/bliiling-flow.type';

const billingFlow: IBillingFlow = {
  [BillingActionEnum.EDIT]: {
    return: () => BillingStatusEnum.PENDING_APPROVAL,
  },
  [BillingActionEnum.APPROVE]: {
    return: () => BillingStatusEnum.APPROVED,
  },
  [BillingActionEnum.CANCEL]: {
    return: () => BillingStatusEnum.CANCELLED,
  },
  [BillingActionEnum.SETTLE]: {
    return: () => BillingStatusEnum.SETTLED,
  },
  [BillingActionEnum.REJECT]: {
    return: () => BillingStatusEnum.REJECTED,
  },
};

export default billingFlow;
