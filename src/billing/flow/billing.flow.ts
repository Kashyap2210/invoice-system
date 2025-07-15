import {
  BillingActionEnum,
  BillingStatusEnum,
  IBillingFlow,
} from 'invoice-system-common';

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
